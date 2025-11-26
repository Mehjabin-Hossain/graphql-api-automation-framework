import { faker } from "@faker-js/faker";
import type { CreateProductInput } from "../../types/product.types";

export const createRandomProduct = (overrides: Partial<CreateProductInput> = {}): CreateProductInput => ({
  name: faker.commerce.productName(),
  sku: `SKU-${faker.string.alphanumeric({ length: 10, casing: "upper" })}`,
  description: faker.commerce.productDescription(),
  price: Number(faker.commerce.price({ min: 10, max: 300, dec: 2 })),
  stockQuantity: faker.number.int({ min: 5, max: 100 }),
  status: "ACTIVE",
  ...overrides
});
