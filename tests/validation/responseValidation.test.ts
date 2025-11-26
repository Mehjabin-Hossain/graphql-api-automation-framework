import { GET_PRODUCT_BY_ID } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess, expectValidProduct } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { seededProducts } from "../../src/test-data/staticData";

describe("Validation - Response", () => {
  test("should_validate_product_response_contract", async () => {
    const response = await createAnonymousClient().sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, {
      id: seededProducts.keyboard.id
    });

    expectValidProduct(expectGraphQLSuccess(response).product);
  });
});
