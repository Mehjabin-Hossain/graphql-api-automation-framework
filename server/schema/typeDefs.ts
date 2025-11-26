export const typeDefs = `#graphql
  enum UserRole {
    ADMIN
    CUSTOMER
  }

  enum UserStatus {
    ACTIVE
    INACTIVE
  }

  enum ProductStatus {
    ACTIVE
    INACTIVE
    OUT_OF_STOCK
  }

  enum OrderStatus {
    PENDING
    CONFIRMED
    SHIPPED
    DELIVERED
    CANCELLED
  }

  enum SortOrder {
    ASC
    DESC
  }

  type User {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    role: UserRole!
    status: UserStatus!
    createdAt: String!
  }

  type Product {
    id: ID!
    name: String!
    sku: String!
    description: String!
    price: Float!
    stockQuantity: Int!
    status: ProductStatus!
    createdAt: String!
  }

  type OrderItem {
    id: ID!
    product: Product!
    quantity: Int!
    unitPrice: Float!
    subtotal: Float!
  }

  type Order {
    id: ID!
    user: User!
    items: [OrderItem!]!
    totalAmount: Float!
    status: OrderStatus!
    createdAt: String!
  }

  type PageInfo {
    page: Int!
    limit: Int!
    totalRecords: Int!
    totalPages: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
  }

  type ProductPage {
    items: [Product!]!
    pageInfo: PageInfo!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterUserInput {
    firstName: String!
    lastName: String!
    email: String!
    password: String!
  }

  input CreateUserInput {
    firstName: String!
    lastName: String!
    email: String!
    password: String!
    role: UserRole
    status: UserStatus
  }

  input UpdateUserInput {
    firstName: String
    lastName: String
    email: String
    role: UserRole
    status: UserStatus
  }

  input CreateProductInput {
    name: String!
    sku: String!
    description: String!
    price: Float!
    stockQuantity: Int!
    status: ProductStatus
  }

  input UpdateProductInput {
    name: String
    sku: String
    description: String
    price: Float
    stockQuantity: Int
    status: ProductStatus
  }

  input CreateOrderItemInput {
    productId: ID!
    quantity: Int!
  }

  input CreateOrderInput {
    userId: ID
    items: [CreateOrderItemInput!]!
  }

  type Query {
    users: [User!]!
    user(id: ID!): User!
    userByEmail(email: String!): User!
    products(
      page: Int
      limit: Int
      minPrice: Float
      maxPrice: Float
      status: ProductStatus
      sortBy: String
      sortOrder: SortOrder
    ): ProductPage!
    product(id: ID!): Product!
    productBySku(sku: String!): Product!
    productsByStatus(status: ProductStatus!): [Product!]!
    orders: [Order!]!
    order(id: ID!): Order!
    ordersByUser(userId: ID!): [Order!]!
  }

  type Mutation {
    registerUser(input: RegisterUserInput!): User!
    login(email: String!, password: String!): AuthPayload!
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User!
    deleteUser(id: ID!): Boolean!
    createProduct(input: CreateProductInput!): Product!
    updateProduct(id: ID!, input: UpdateProductInput!): Product!
    deleteProduct(id: ID!): Boolean!
    createOrder(input: CreateOrderInput!): Order!
    updateOrderStatus(id: ID!, status: OrderStatus!): Order!
    cancelOrder(id: ID!): Order!
  }
`;
