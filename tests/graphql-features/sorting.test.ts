import { GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";

const isAscending = <T>(values: T[]): boolean =>
  values.every((value, index) => index === 0 || String(values[index - 1]) <= String(value));

const isDescending = <T>(values: T[]): boolean =>
  values.every((value, index) => index === 0 || String(values[index - 1]) >= String(value));

describe("GraphQL Features - Sorting", () => {
  test("should_sort_products_by_price_ascending", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: Array<{ price: number }> } }>(
      GET_PRODUCTS,
      { sortBy: "price", sortOrder: "ASC" }
    );

    expect(isAscending(expectGraphQLSuccess(response).products.items.map((product) => product.price))).toBe(true);
  });

  test("should_sort_products_by_price_descending", async () => {
    const response = await createAnonymousClient().sendQuery<{ products: { items: Array<{ price: number }> } }>(
      GET_PRODUCTS,
      { sortBy: "price", sortOrder: "DESC" }
    );

    expect(isDescending(expectGraphQLSuccess(response).products.items.map((product) => product.price))).toBe(true);
  });

  test("should_sort_products_by_name_ascending_and_descending", async () => {
    const client = createAnonymousClient();
    const asc = await client.sendQuery<{ products: { items: Array<{ name: string }> } }>(GET_PRODUCTS, {
      sortBy: "name",
      sortOrder: "ASC"
    });
    const desc = await client.sendQuery<{ products: { items: Array<{ name: string }> } }>(GET_PRODUCTS, {
      sortBy: "name",
      sortOrder: "DESC"
    });

    expect(isAscending(expectGraphQLSuccess(asc).products.items.map((product) => product.name))).toBe(true);
    expect(isDescending(expectGraphQLSuccess(desc).products.items.map((product) => product.name))).toBe(true);
  });
});
