import {
  CREATE_PRODUCT,
  DELETE_PRODUCT,
  UPDATE_PRODUCT
} from "../../src/graphql/mutations/productMutations";
import { expectGraphQLSuccess, expectValidProduct } from "../../src/helpers/assertionHelper";
import { createAdminClient } from "../../src/helpers/graphqlHelper";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";

describe("Mutations - Products", () => {
  test("should_allow_admin_to_create_product", async () => {
    const client = await createAdminClient();
    const input = createRandomProduct();

    const response = await client.sendAuthenticatedMutation<{ createProduct: unknown }>(CREATE_PRODUCT, { input });

    const data = expectGraphQLSuccess(response);
    const product = expectValidProduct(data.createProduct);
    expect(product.sku).toBe(input.sku);
  });

  test("should_allow_admin_to_update_and_delete_product", async () => {
    const client = await createAdminClient();
    const createResponse = await client.sendAuthenticatedMutation<{ createProduct: { id: string } }>(
      CREATE_PRODUCT,
      { input: createRandomProduct() }
    );
    const created = expectGraphQLSuccess(createResponse).createProduct;

    const updateResponse = await client.sendAuthenticatedMutation<{ updateProduct: unknown }>(UPDATE_PRODUCT, {
      id: created.id,
      input: { price: 199.99 }
    });
    expect(expectValidProduct(expectGraphQLSuccess(updateResponse).updateProduct).price).toBe(199.99);

    const deleteResponse = await client.sendAuthenticatedMutation<{ deleteProduct: boolean }>(DELETE_PRODUCT, {
      id: created.id
    });
    expect(expectGraphQLSuccess(deleteResponse).deleteProduct).toBe(true);
  });
});
