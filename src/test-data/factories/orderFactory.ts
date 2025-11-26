import type { CreateOrderInput } from "../../types/order.types";

export const createRandomOrderInput = (productId: string, quantity = 1, userId?: string): CreateOrderInput => ({
  userId,
  items: [
    {
      productId,
      quantity
    }
  ]
});
