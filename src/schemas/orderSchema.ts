import { z } from "zod";
import { productSchema } from "./productSchema";
import { userSchema } from "./userSchema";

export const orderItemSchema = z.object({
  id: z.string(),
  product: productSchema,
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  subtotal: z.number().positive()
});

export const orderSchema = z.object({
  id: z.string(),
  user: userSchema,
  items: z.array(orderItemSchema).min(1),
  totalAmount: z.number().positive(),
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
  createdAt: z.string()
});
