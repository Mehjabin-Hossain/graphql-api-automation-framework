import { faker } from "@faker-js/faker";
import type { CreateUserInput, RegisterUserInput } from "../../types/user.types";

export const createRandomRegisterUser = (overrides: Partial<RegisterUserInput> = {}): RegisterUserInput => ({
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  email: faker.internet.email().toLowerCase(),
  password: "Customer123!",
  ...overrides
});

export const createRandomUser = (overrides: Partial<CreateUserInput> = {}): CreateUserInput => ({
  ...createRandomRegisterUser(),
  role: "CUSTOMER",
  status: "ACTIVE",
  ...overrides
});
