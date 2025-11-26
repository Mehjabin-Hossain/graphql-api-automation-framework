import { GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess, expectValidProduct } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

describe("GraphQL Features - Fragments", () => {
  test("should_return_expected_fields_when_reusable_product_fragment_is_used", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: unknown[] } }>(GET_PRODUCTS, {
      page: 1,
      limit: 1
    });

    const product = expectValidProduct(expectGraphQLSuccess(response).products.items[0]);
    expect(product).toHaveProperty("sku");
    expect(product).toHaveProperty("stockQuantity");
  });
});
