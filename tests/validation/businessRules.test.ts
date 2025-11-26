import { CREATE_ORDER, UPDATE_ORDER_STATUS, CANCEL_ORDER } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { GET_PRODUCT_BY_ID } from "../../src/graphql/queries/productQueries";
import {
  expectGraphQLErrorCode,
  expectGraphQLSuccess,
  expectValidOrder,
  expectValidProduct
} from "../../src/helpers/assertionHelper";
import { createAdminClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { createRandomOrderInput } from "../../src/test-data/factories/orderFactory";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";

describe("Validation - Business Rules", () => {
  test("should_decrease_product_stock_after_order_creation", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: 4, price: 25 })
    });
    const productId = expectGraphQLSuccess(productResponse).createProduct.id;

    const customer = await createCustomerClient();
    await customer.sendAuthenticatedMutation(CREATE_ORDER, {
      input: createRandomOrderInput(productId, 2)
    });

    const productAfterOrder = await customer.sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, { id: productId });
    expect(expectValidProduct(expectGraphQLSuccess(productAfterOrder).product).stockQuantity).toBe(2);
  });

  test("should_restore_stock_when_order_is_cancelled", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: 4, price: 25 })
    });
    const productId = expectGraphQLSuccess(productResponse).createProduct.id;

    const customer = await createCustomerClient();
    const orderResponse = await customer.sendAuthenticatedMutation<{ createOrder: { id: string } }>(CREATE_ORDER, {
      input: createRandomOrderInput(productId, 2)
    });
    const orderId = expectGraphQLSuccess(orderResponse).createOrder.id;

    await customer.sendAuthenticatedMutation(CANCEL_ORDER, { id: orderId });

    const productAfterCancel = await customer.sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, { id: productId });
    expect(expectValidProduct(expectGraphQLSuccess(productAfterCancel).product).stockQuantity).toBe(4);
  });

  test("should_reject_order_when_requested_quantity_exceeds_stock", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: 1 })
    });
    const productId = expectGraphQLSuccess(productResponse).createProduct.id;

    const customer = await createCustomerClient();
    const response = await customer.sendAuthenticatedMutation(CREATE_ORDER, {
      input: createRandomOrderInput(productId, 2)
    });

    expectGraphQLErrorCode(response, "BAD_USER_INPUT");
  });

  test("should_reject_cancelling_delivered_order", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: 3 })
    });
    const productId = expectGraphQLSuccess(productResponse).createProduct.id;

    const customer = await createCustomerClient();
    const orderResponse = await customer.sendAuthenticatedMutation<{ createOrder: unknown }>(CREATE_ORDER, {
      input: createRandomOrderInput(productId, 1)
    });
    const order = expectValidOrder(expectGraphQLSuccess(orderResponse).createOrder);
    await admin.sendAuthenticatedMutation(UPDATE_ORDER_STATUS, { id: order.id, status: "DELIVERED" });

    const cancelResponse = await customer.sendAuthenticatedMutation(CANCEL_ORDER, { id: order.id });

    expectGraphQLErrorCode(cancelResponse, "BAD_USER_INPUT");
  });
});
