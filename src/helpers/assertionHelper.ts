import { z } from "zod";
import type { GraphQLExecutionResult } from "../types/graphql.types";
import { orderSchema } from "../schemas/orderSchema";
import { productSchema } from "../schemas/productSchema";
import { userSchema } from "../schemas/userSchema";

export const expectGraphQLSuccess = <TData>(response: GraphQLExecutionResult<TData>): TData => {
  expect(response.status).toBe(200);
  expect(response.errors).toBeUndefined();
  expect(response.data).toBeDefined();
  return response.data as TData;
};

export const expectNoGraphQLErrors = <TData>(response: GraphQLExecutionResult<TData>): void => {
  expect(response.errors).toBeUndefined();
};

export const expectGraphQLError = <TData>(response: GraphQLExecutionResult<TData>): void => {
  expect(response.errors).toBeDefined();
  expect(response.errors?.length).toBeGreaterThan(0);
};

export const expectGraphQLErrorMessage = <TData>(
  response: GraphQLExecutionResult<TData>,
  message: string | RegExp
): void => {
  expectGraphQLError(response);
  if (typeof message === "string") {
    expect(response.errors?.[0]?.message).toContain(message);
  } else {
    expect(response.errors?.[0]?.message).toMatch(message);
  }
};

export const expectGraphQLErrorCode = <TData>(response: GraphQLExecutionResult<TData>, code: string): void => {
  expectGraphQLError(response);
  expect(response.errors?.[0]?.extensions?.code).toBe(code);
};

export const expectResponseTimeBelow = <TData>(
  response: GraphQLExecutionResult<TData>,
  thresholdMs: number
): void => {
  expect(response.duration).toBeLessThan(thresholdMs);
};

const assertSchema = <T>(schema: z.ZodType<T>, value: unknown): T => schema.parse(value);

export const expectValidUser = (value: unknown) => assertSchema(userSchema, value);
export const expectValidProduct = (value: unknown) => assertSchema(productSchema, value);
export const expectValidOrder = (value: unknown) => assertSchema(orderSchema, value);
