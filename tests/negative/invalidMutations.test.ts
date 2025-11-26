import { CREATE_ORDER } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { REGISTER_USER } from "../../src/graphql/mutations/userMutations";
import { expectGraphQLErrorCode, expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAdminClient, createAnonymousClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";
import { createRandomRegisterUser } from "../../src/test-data/factories/userFactory";

describe("Negative - Invalid Mutations", () => {
  test("should_reject_duplicate_email", async () => {
    const client = createAnonymousClient();
    const input = createRandomRegisterUser();
    expectGraphQLSuccess(await client.sendMutation(REGISTER_USER, { input }));

    const duplicateResponse = await client.sendMutation(REGISTER_USER, { input });

    expectGraphQLErrorCode(duplicateResponse, "BAD_USER_INPUT");
  });

  test("should_reject_duplicate_product_sku", async () => {
    const admin = await createAdminClient();
    const input = createRandomProduct();
    expectGraphQLSuccess(await admin.sendAuthenticatedMutation(CREATE_PRODUCT, { input }));

    const duplicateResponse = await admin.sendAuthenticatedMutation(CREATE_PRODUCT, { input });

    expectGraphQLErrorCode(duplicateResponse, "BAD_USER_INPUT");
  });

  test("should_reject_negative_product_price_and_stock_quantity", async () => {
    const admin = await createAdminClient();

    const invalidPrice = await admin.sendAuthenticatedMutation(CREATE_PRODUCT, {
      input: createRandomProduct({ price: -1 })
    });
    const invalidStock = await admin.sendAuthenticatedMutation(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: -1 })
    });

    expectGraphQLErrorCode(invalidPrice, "BAD_USER_INPUT");
    expectGraphQLErrorCode(invalidStock, "BAD_USER_INPUT");
  });

  test("should_reject_zero_order_quantity", async () => {
    const customer = await createCustomerClient();

    const response = await customer.sendAuthenticatedMutation(CREATE_ORDER, {
      input: { items: [{ productId: "1", quantity: 0 }] }
    });

    expectGraphQLErrorCode(response, "BAD_USER_INPUT");
  });
});
