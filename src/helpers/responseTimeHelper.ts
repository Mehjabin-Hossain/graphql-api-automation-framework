import { config } from "../config/config";
import { expectResponseTimeBelow } from "./assertionHelper";
import type { GraphQLExecutionResult } from "../types/graphql.types";

export const expectWithinConfiguredResponseTime = <TData>(response: GraphQLExecutionResult<TData>): void => {
  expectResponseTimeBelow(response, config.responseTimeLimit);
};
