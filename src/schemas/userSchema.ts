import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: z.enum(["ADMIN", "CUSTOMER"]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  createdAt: z.string()
});
