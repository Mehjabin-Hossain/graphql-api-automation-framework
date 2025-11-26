import { expectGraphQLError } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

describe("Negative - Invalid Variables", () => {
  test("should_return_graphql_validation_error_for_invalid_enum_value", async () => {
    const query = `
      query InvalidEnum($status: ProductStatus!) {
        productsByStatus(status: $status) {
          id
        }
      }
    `;

    const response = await createAnonymousClient().sendQuery(query, { status: "ARCHIVED" });

    expectGraphQLError(response);
  });

  test("should_return_graphql_validation_error_for_wrong_variable_type", async () => {
    const query = `
      query WrongVariableType($limit: Int) {
        products(limit: $limit) {
          items {
            id
          }
          pageInfo {
            limit
          }
        }
      }
    `;

    const response = await createAnonymousClient().sendQuery(query, { limit: "not-an-int" });

    expectGraphQLError(response);
  });
});
