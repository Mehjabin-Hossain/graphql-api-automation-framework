import { expectGraphQLError, expectGraphQLErrorCode } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

describe("Negative - Invalid Queries", () => {
  test("should_return_graphql_error_for_unknown_field", async () => {
    const query = `
      query UnknownField {
        product(id: "1") {
          unknownField
        }
      }
    `;

    const response = await createAnonymousClient().sendQuery(query);

    expectGraphQLError(response);
  });

  test("should_return_transport_or_graphql_error_for_invalid_query_syntax", async () => {
    const response = await createAnonymousClient().sendQuery("query BrokenQuery { product(id: \"1\") { id ");

    expect(response.status).toBeGreaterThanOrEqual(400);
    expectGraphQLError(response);
  });

  test("should_return_not_found_when_product_does_not_exist", async () => {
    const query = `
      query MissingProduct($id: ID!) {
        product(id: $id) {
          id
        }
      }
    `;

    const response = await createAnonymousClient().sendQuery(query, { id: "missing-product" });

    expectGraphQLErrorCode(response, "NOT_FOUND");
  });
});
