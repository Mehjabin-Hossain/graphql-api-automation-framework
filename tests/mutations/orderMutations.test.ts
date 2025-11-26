import { CREATE_ORDER, UPDATE_ORDER_STATUS, CANCEL_ORDER } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { expectGraphQLSuccess, expectValidOrder } from "../../src/helpers/assertionHelper";
import { createAdminClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { createRandomOrderInput } from "../../src/test-data/factories/orderFactory";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";

describe("Mutations - Orders", () => {
  test("should_create_order_and_calculate_total_amount", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string; price: number } }>(
      CREATE_PRODUCT,
      { input: createRandomProduct({ price: 50, stockQuantity: 10 }) }
    );
    const product = expectGraphQLSuccess(productResponse).createProduct;

    const customer = await createCustomerClient();
    const response = await customer.sendAuthenticatedMutation<{ createOrder: unknown }>(CREATE_ORDER, {
      input: createRandomOrderInput(product.id, 2)
    });

    const order = expectValidOrder(expectGraphQLSuccess(response).createOrder);
    expect(order.items[0]?.subtotal).toBe(100);
    expect(order.totalAmount).toBe(100);
  });

  test("should_update_order_status_and_cancel_order", async () => {
    const admin = await createAdminClient();
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: createRandomProduct({ stockQuantity: 5 })
    });
    const product = expectGraphQLSuccess(productResponse).createProduct;

    const customer = await createCustomerClient();
    const orderResponse = await customer.sendAuthenticatedMutation<{ createOrder: { id: string } }>(CREATE_ORDER, {
      input: createRandomOrderInput(product.id, 1)
    });
    const order = expectGraphQLSuccess(orderResponse).createOrder;

    const statusResponse = await admin.sendAuthenticatedMutation<{ updateOrderStatus: unknown }>(
      UPDATE_ORDER_STATUS,
      { id: order.id, status: "CONFIRMED" }
    );
    expect(expectValidOrder(expectGraphQLSuccess(statusResponse).updateOrderStatus).status).toBe("CONFIRMED");

    const cancelResponse = await customer.sendAuthenticatedMutation<{ cancelOrder: unknown }>(CANCEL_ORDER, {
      id: order.id
    });
    expect(expectValidOrder(expectGraphQLSuccess(cancelResponse).cancelOrder).status).toBe("CANCELLED");
  });
});
