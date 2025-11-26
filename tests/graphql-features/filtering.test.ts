import { GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

describe("GraphQL Features - Filtering", () => {
  test("should_return_only_active_products_when_status_filter_is_used", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: Array<{ status: string }> } }>(
      GET_PRODUCTS,
      { status: "ACTIVE" }
    );

    const products = expectGraphQLSuccess(response).products.items;
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((product) => product.status === "ACTIVE")).toBe(true);
  });

  test("should_filter_products_by_price_range", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: Array<{ price: number }> } }>(
      GET_PRODUCTS,
      { minPrice: 40, maxPrice: 130 }
    );

    const products = expectGraphQLSuccess(response).products.items;
    expect(products.every((product) => product.price >= 40 && product.price <= 130)).toBe(true);
  });
});
