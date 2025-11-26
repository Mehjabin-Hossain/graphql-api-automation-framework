import { GraphQLError } from "graphql";
import { canAccessUser, createToken, requireAuthenticated, requireRole } from "../auth/auth";
import { database, hydrateOrder, nextId, toPublicUser } from "../data/database";
import type { GraphQLContext } from "../auth/auth";
import type { CreateOrderInput, Order, OrderStatus } from "../../src/types/order.types";
import type {
  CreateProductInput,
  Product,
  ProductFilterArgs,
  UpdateProductInput
} from "../../src/types/product.types";
import type { CreateUserInput, UpdateUserInput, User } from "../../src/types/user.types";

const now = (): string => new Date().toISOString();

const badRequest = (message: string): never => {
  throw new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
};

const notFound = (entity: string): never => {
  throw new GraphQLError(`${entity} was not found`, { extensions: { code: "NOT_FOUND" } });
};

const forbidden = (message: string): never => {
  throw new GraphQLError(message, { extensions: { code: "FORBIDDEN" } });
};

const validateUserUniqueness = (email: string, ignoreUserId?: string): void => {
  const duplicate = database.users.find((user) => user.email === email && user.id !== ignoreUserId);
  if (duplicate) {
    badRequest("Email must be unique");
  }
};

const validateProductUniqueness = (sku: string, ignoreProductId?: string): void => {
  const duplicate = database.products.find((product) => product.sku === sku && product.id !== ignoreProductId);
  if (duplicate) {
    badRequest("SKU must be unique");
  }
};

const validateProductInput = (input: CreateProductInput | UpdateProductInput): void => {
  if (input.price !== undefined && input.price <= 0) {
    badRequest("Product price must be greater than 0");
  }

  if (input.stockQuantity !== undefined && input.stockQuantity < 0) {
    badRequest("Stock quantity must be greater than or equal to 0");
  }
};

const findUserOrThrow = (id: string): User => database.users.find((user) => user.id === id) ?? notFound("User");

const findProductOrThrow = (id: string): Product =>
  database.products.find((product) => product.id === id) ?? notFound("Product");

const findOrderOrThrow = (id: string): Order => database.orders.find((order) => order.id === id) ?? notFound("Order");

const paginateProducts = (products: Product[], page = 1, limit = 10) => {
  if (page < 1) {
    badRequest("Page must be greater than or equal to 1");
  }

  if (limit < 1 || limit > 50) {
    badRequest("Limit must be between 1 and 50");
  }

  const totalRecords = products.length;
  const totalPages = Math.ceil(totalRecords / limit);
  const start = (page - 1) * limit;
  const items = products.slice(start, start + limit);

  return {
    items,
    pageInfo: {
      page,
      limit,
      totalRecords,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0
    }
  };
};

export const resolvers = {
  Query: {
    users: (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      return database.users.map(toPublicUser);
    },
    user: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      const user = findUserOrThrow(args.id);
      if (!canAccessUser(context, user.id)) {
        forbidden("You can only view your own user profile");
      }
      return toPublicUser(user);
    },
    userByEmail: (_parent: unknown, args: { email: string }, context: GraphQLContext) => {
      const user = database.users.find((candidate) => candidate.email === args.email) ?? notFound("User");
      if (!canAccessUser(context, user.id)) {
        forbidden("You can only view your own user profile");
      }
      return toPublicUser(user);
    },
    products: (_parent: unknown, args: ProductFilterArgs) => {
      let products = [...database.products];

      if (args.status) {
        products = products.filter((product) => product.status === args.status);
      }

      if (args.minPrice !== null && args.minPrice !== undefined) {
        products = products.filter((product) => product.price >= Number(args.minPrice));
      }

      if (args.maxPrice !== null && args.maxPrice !== undefined) {
        products = products.filter((product) => product.price <= Number(args.maxPrice));
      }

      if (args.sortBy) {
        const allowedSortFields = new Set(["name", "price", "stockQuantity", "createdAt"]);
        if (!allowedSortFields.has(args.sortBy)) {
          badRequest("Unsupported product sort field");
        }

        products.sort((left, right) => {
          const leftValue = left[args.sortBy as keyof Product];
          const rightValue = right[args.sortBy as keyof Product];
          if (leftValue < rightValue) {
            return args.sortOrder === "DESC" ? 1 : -1;
          }
          if (leftValue > rightValue) {
            return args.sortOrder === "DESC" ? -1 : 1;
          }
          return 0;
        });
      }

      return paginateProducts(products, args.page ?? 1, args.limit ?? 10);
    },
    product: (_parent: unknown, args: { id: string }) => findProductOrThrow(args.id),
    productBySku: (_parent: unknown, args: { sku: string }) =>
      database.products.find((product) => product.sku === args.sku) ?? notFound("Product"),
    productsByStatus: (_parent: unknown, args: { status: string }) =>
      database.products.filter((product) => product.status === args.status),
    orders: (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      return database.orders.map(hydrateOrder);
    },
    order: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      const order = findOrderOrThrow(args.id);
      if (context.currentUser?.role !== "ADMIN" && context.currentUser?.id !== order.userId) {
        forbidden("You can only view your own orders");
      }
      return hydrateOrder(order);
    },
    ordersByUser: (_parent: unknown, args: { userId: string }, context: GraphQLContext) => {
      if (!canAccessUser(context, args.userId)) {
        forbidden("You can only view your own orders");
      }
      return database.orders.filter((order) => order.userId === args.userId).map(hydrateOrder);
    }
  },
  Mutation: {
    registerUser: (_parent: unknown, args: { input: CreateUserInput }) => {
      validateUserUniqueness(args.input.email);
      const user: User = {
        id: nextId(),
        firstName: args.input.firstName,
        lastName: args.input.lastName,
        email: args.input.email,
        password: args.input.password,
        role: "CUSTOMER",
        status: "ACTIVE",
        createdAt: now()
      };
      database.users.push(user);
      return toPublicUser(user);
    },
    login: (_parent: unknown, args: { email: string; password: string }) => {
      const user = database.users.find(
        (candidate) => candidate.email === args.email && candidate.password === args.password
      );
      if (!user) {
        throw new GraphQLError("Invalid email or password", {
          extensions: { code: "UNAUTHENTICATED" }
        });
      }

      return {
        token: createToken(user),
        user: toPublicUser(user)
      };
    },
    createUser: (_parent: unknown, args: { input: CreateUserInput }, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      validateUserUniqueness(args.input.email);
      const user: User = {
        id: nextId(),
        firstName: args.input.firstName,
        lastName: args.input.lastName,
        email: args.input.email,
        password: args.input.password,
        role: args.input.role ?? "CUSTOMER",
        status: args.input.status ?? "ACTIVE",
        createdAt: now()
      };
      database.users.push(user);
      return toPublicUser(user);
    },
    updateUser: (_parent: unknown, args: { id: string; input: UpdateUserInput }, context: GraphQLContext) => {
      const currentUser = requireAuthenticated(context);
      const user = findUserOrThrow(args.id);

      if (currentUser.role !== "ADMIN" && currentUser.id !== user.id) {
        forbidden("You cannot update another user");
      }

      if (currentUser.role !== "ADMIN" && (args.input.role || args.input.status)) {
        forbidden("Customers cannot update role or status");
      }

      if (args.input.email) {
        validateUserUniqueness(args.input.email, user.id);
      }

      Object.assign(user, args.input);
      return toPublicUser(user);
    },
    deleteUser: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      const currentUser = requireAuthenticated(context);
      if (currentUser.role !== "ADMIN" && currentUser.id !== args.id) {
        forbidden("You cannot delete another user");
      }

      const index = database.users.findIndex((user) => user.id === args.id);
      if (index === -1) {
        notFound("User");
      }

      database.users.splice(index, 1);
      return true;
    },
    createProduct: (_parent: unknown, args: { input: CreateProductInput }, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      validateProductInput(args.input);
      validateProductUniqueness(args.input.sku);
      const product: Product = {
        id: nextId(),
        ...args.input,
        status: args.input.status ?? (args.input.stockQuantity === 0 ? "OUT_OF_STOCK" : "ACTIVE"),
        createdAt: now()
      };
      database.products.push(product);
      return product;
    },
    updateProduct: (_parent: unknown, args: { id: string; input: UpdateProductInput }, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      const product = findProductOrThrow(args.id);
      validateProductInput(args.input);
      if (args.input.sku) {
        validateProductUniqueness(args.input.sku, product.id);
      }
      Object.assign(product, args.input);
      if (product.stockQuantity === 0 && !args.input.status) {
        product.status = "OUT_OF_STOCK";
      }
      return product;
    },
    deleteProduct: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      const index = database.products.findIndex((product) => product.id === args.id);
      if (index === -1) {
        notFound("Product");
      }
      database.products.splice(index, 1);
      return true;
    },
    createOrder: (_parent: unknown, args: { input: CreateOrderInput }, context: GraphQLContext) => {
      const currentUser = requireAuthenticated(context);
      const userId = args.input.userId ?? currentUser.id;
      if (currentUser.role !== "ADMIN" && userId !== currentUser.id) {
        forbidden("Customers can only create orders for themselves");
      }

      if (args.input.items.length === 0) {
        badRequest("Order must contain at least one item");
      }

      const orderItems = args.input.items.map((item) => {
        if (item.quantity <= 0) {
          badRequest("Order item quantity must be greater than 0");
        }

        const product = findProductOrThrow(item.productId);
        if (product.status !== "ACTIVE") {
          badRequest("Only active products can be ordered");
        }

        if (item.quantity > product.stockQuantity) {
          badRequest("Requested quantity exceeds available stock");
        }

        return {
          id: nextId(),
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.price,
          subtotal: Number((item.quantity * product.price).toFixed(2))
        };
      });

      for (const item of orderItems) {
        const product = findProductOrThrow(item.productId);
        product.stockQuantity -= item.quantity;
        if (product.stockQuantity === 0) {
          product.status = "OUT_OF_STOCK";
        }
      }

      const order: Order = {
        id: nextId(),
        userId,
        items: orderItems,
        totalAmount: Number(orderItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)),
        status: "PENDING",
        createdAt: now()
      };

      database.orders.push(order);
      return hydrateOrder(order);
    },
    updateOrderStatus: (_parent: unknown, args: { id: string; status: OrderStatus }, context: GraphQLContext) => {
      requireRole(context, "ADMIN");
      const order = findOrderOrThrow(args.id);
      order.status = args.status;
      return hydrateOrder(order);
    },
    cancelOrder: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      const currentUser = requireAuthenticated(context);
      const order = findOrderOrThrow(args.id);

      if (currentUser.role !== "ADMIN" && currentUser.id !== order.userId) {
        forbidden("You cannot cancel another customer's order");
      }

      if (order.status === "DELIVERED" || order.status === "CANCELLED") {
        badRequest("Only active, undelivered orders can be cancelled");
      }

      for (const item of order.items) {
        const product = findProductOrThrow(item.productId);
        product.stockQuantity += item.quantity;
        if (product.status === "OUT_OF_STOCK" && product.stockQuantity > 0) {
          product.status = "ACTIVE";
        }
      }

      order.status = "CANCELLED";
      return hydrateOrder(order);
    }
  }
};
