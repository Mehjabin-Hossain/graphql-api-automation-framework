import { GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { expectGraphQLErrorCode, expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

describe("GraphQL Features - Pagination", () => {
  test("should_return_first_page_with_custom_page_size", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: Array<{ id: string }>; pageInfo: { page: number; limit: number } } }>(
      GET_PRODUCTS,
      { page: 1, limit: 2 }
    );

    const products = expectGraphQLSuccess(response).products;
    expect(products.items).toHaveLength(2);
    expect(products.pageInfo.page).toBe(1);
    expect(products.pageInfo.limit).toBe(2);
  });

  test("should_return_unique_records_on_second_page", async () => {
    const client = createAnonymousClient();
    const first = await client.sendQuery<{ products: { items: Array<{ id: string }> } }>(GET_PRODUCTS, {
      page: 1,
      limit: 2
    });
    const second = await client.sendQuery<{ products: { items: Array<{ id: string }>; pageInfo: { page: number } } }>(
      GET_PRODUCTS,
      { page: 2, limit: 2 }
    );

    const firstIds = expectGraphQLSuccess(first).products.items.map((product) => product.id);
    const secondData = expectGraphQLSuccess(second).products;
    const secondIds = secondData.items.map((product) => product.id);
    expect(secondData.pageInfo.page).toBe(2);
    expect(firstIds.some((id) => secondIds.includes(id))).toBe(false);
  });

  test("should_return_empty_items_for_page_beyond_available_records", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: unknown[]; pageInfo: { page: number } } }>(
      GET_PRODUCTS,
      { page: 999, limit: 10 }
    );

    const products = expectGraphQLSuccess(response).products;
    expect(products.items).toHaveLength(0);
    expect(products.pageInfo.page).toBe(999);
  });

  test("should_reject_invalid_page_and_limit", async () => {
    const client = createAnonymousClient();

    const invalidPage = await client.sendQuery(GET_PRODUCTS, { page: 0, limit: 10 });
    const invalidLimit = await client.sendQuery(GET_PRODUCTS, { page: 1, limit: 1000 });

    expectGraphQLErrorCode(invalidPage, "BAD_USER_INPUT");
    expectGraphQLErrorCode(invalidLimit, "BAD_USER_INPUT");
  });
});
