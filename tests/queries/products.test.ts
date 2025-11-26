import { GET_PRODUCT_BY_ID, GET_PRODUCT_BY_SKU, GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess, expectValidProduct } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { seededProducts } from "../../src/test-data/staticData";
import { productPageSchema } from "../../src/schemas/productSchema";

describe("Queries - Products", () => {
  test("should_return_all_products_with_pagination_metadata", async () => {
    const client = createAnonymousClient();

    const response = await client.sendQuery<{ products: unknown }>(GET_PRODUCTS, { page: 1, limit: 5 });

    const data = expectGraphQLSuccess(response);
    const products = productPageSchema.parse(data.products);
    expect(products.items.length).toBeGreaterThan(0);
    expect(products.pageInfo.page).toBe(1);
    expect(products.pageInfo.totalRecords).toBeGreaterThanOrEqual(products.items.length);
  });

  test("should_return_product_when_valid_id_is_provided", async () => {
    const client = createAnonymousClient();

    const response = await client.sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, {
      id: seededProducts.keyboard.id
    });

    const data = expectGraphQLSuccess(response);
    const product = expectValidProduct(data.product);
    expect(product.id).toBe(seededProducts.keyboard.id);
  });

  test("should_return_product_when_valid_sku_is_provided", async () => {
    const client = createAnonymousClient();

    const response = await client.sendQuery<{ productBySku: unknown }>(GET_PRODUCT_BY_SKU, {
      sku: seededProducts.keyboard.sku
    });

    const data = expectGraphQLSuccess(response);
    const product = expectValidProduct(data.productBySku);
    expect(product.sku).toBe(seededProducts.keyboard.sku);
  });
});
