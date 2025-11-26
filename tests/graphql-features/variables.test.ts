import { GET_USER_BY_ID } from "../../src/graphql/queries/userQueries";
import {
  expectGraphQLError,
  expectGraphQLErrorCode,
  expectGraphQLSuccess
} from "../../src/helpers/assertionHelper";
import { createAdminClient } from "../../src/helpers/graphqlHelper";
import { seededUsers } from "../../src/test-data/staticData";

describe("GraphQL Features - Variables", () => {
  test("should_use_valid_graphql_variable", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery(GET_USER_BY_ID, { id: seededUsers.customer.id });

    expectGraphQLSuccess(response);
  });

  test("should_return_graphql_error_for_missing_required_variable", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery(GET_USER_BY_ID, {});

    expectGraphQLError(response);
  });

  test("should_return_graphql_error_for_null_required_variable", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery(GET_USER_BY_ID, { id: null });

    expectGraphQLError(response);
  });

  test("should_return_graphql_error_for_nonexistent_user_variable_value", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery(GET_USER_BY_ID, { id: "999999" });

    expectGraphQLErrorCode(response, "NOT_FOUND");
  });
});
