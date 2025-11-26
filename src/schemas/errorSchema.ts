import { z } from "zod";

export const graphQLErrorSchema = z.object({
  message: z.string(),
  path: z.array(z.union([z.string(), z.number()])).optional(),
  extensions: z
    .object({
      code: z.string().optional()
    })
    .passthrough()
    .optional()
});
