import type { Order, OrderItem } from "../../src/types/order.types";
import type { Product } from "../../src/types/product.types";
import type { PublicUser, User } from "../../src/types/user.types";

export interface Database {
  users: User[];
  products: Product[];
  orders: Order[];
}

const now = (): string => new Date().toISOString();

export const database: Database = {
  users: [
    {
      id: "1",
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      password: "Admin123!",
      role: "ADMIN",
      status: "ACTIVE",
      createdAt: now()
    },
    {
      id: "2",
      firstName: "Customer",
      lastName: "One",
      email: "customer@example.com",
      password: "Customer123!",
      role: "CUSTOMER",
      status: "ACTIVE",
      createdAt: now()
    },
    {
      id: "3",
      firstName: "Customer",
      lastName: "Two",
      email: "customer2@example.com",
      password: "Customer123!",
      role: "CUSTOMER",
      status: "ACTIVE",
      createdAt: now()
    }
  ],
  products: [
    {
      id: "1",
      name: "Mechanical Keyboard",
      sku: "SKU-KEYBOARD-001",
      description: "Tactile wireless keyboard",
      price: 129.99,
      stockQuantity: 25,
      status: "ACTIVE",
      createdAt: now()
    },
    {
      id: "2",
      name: "USB-C Dock",
      sku: "SKU-DOCK-002",
      description: "Multi-port productivity dock",
      price: 89.5,
      stockQuantity: 15,
      status: "ACTIVE",
      createdAt: now()
    },
    {
      id: "3",
      name: "Laptop Stand",
      sku: "SKU-STAND-003",
      description: "Adjustable aluminum stand",
      price: 44.95,
      stockQuantity: 0,
      status: "OUT_OF_STOCK",
      createdAt: now()
    },
    {
      id: "4",
      name: "Privacy Screen",
      sku: "SKU-SCREEN-004",
      description: "Reusable magnetic privacy screen",
      price: 34.25,
      stockQuantity: 10,
      status: "INACTIVE",
      createdAt: now()
    },
    {
      id: "5",
      name: "Noise Cancelling Headset",
      sku: "SKU-HEADSET-005",
      description: "USB headset for calls",
      price: 149.0,
      stockQuantity: 8,
      status: "ACTIVE",
      createdAt: now()
    }
  ],
  orders: [
    {
      id: "1",
      userId: "2",
      items: [
        {
          id: "1",
          productId: "1",
          quantity: 1,
          unitPrice: 129.99,
          subtotal: 129.99
        }
      ],
      totalAmount: 129.99,
      status: "PENDING",
      createdAt: now()
    }
  ]
};

let idCounter = 1000;

export const nextId = (): string => {
  idCounter += 1;
  return String(idCounter);
};

export const toPublicUser = (user: User): PublicUser => {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt
  };
};

export const hydrateOrder = (order: Order): Order => ({
  ...order,
  user: database.users.find((user) => user.id === order.userId)
    ? toPublicUser(database.users.find((user) => user.id === order.userId) as User)
    : undefined,
  items: order.items.map<OrderItem>((item) => ({
    ...item,
    product: database.products.find((product) => product.id === item.productId)
  }))
});
