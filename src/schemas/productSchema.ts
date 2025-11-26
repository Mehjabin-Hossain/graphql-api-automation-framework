import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string(),
  description: z.string(),
  price: z.number().positive(),
  stockQuantity: z.number().int().nonnegative(),
  status: z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"]),
  createdAt: z.string()
});

export const productPageSchema = z.object({
  items: z.array(productSchema),
  pageInfo: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    totalRecords: z.number().int(),
    totalPages: z.number().int(),
    hasNextPage: z.boolean(),
    hasPreviousPage: z.boolean()
  })
});
