import { GET_ORDER_BY_ID, GET_ORDERS, GET_ORDERS_BY_USER } from "../../src/graphql/queries/orderQueries";
import { expectGraphQLSuccess, expectValidOrder } from "../../src/helpers/assertionHelper";
import { createAdminClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { seededOrders, seededUsers } from "../../src/test-data/staticData";

describe("Queries - Orders", () => {
  test("should_return_all_orders_for_admin", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery<{ orders: unknown[] }>(GET_ORDERS);

    const data = expectGraphQLSuccess(response);
    expect(data.orders.length).toBeGreaterThanOrEqual(1);
    data.orders.forEach(expectValidOrder);
  });

  test("should_return_order_by_id_for_owner", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedQuery<{ order: unknown }>(GET_ORDER_BY_ID, {
      id: seededOrders.pendingOrder.id
    });

    const data = expectGraphQLSuccess(response);
    const order = expectValidOrder(data.order);
    expect(order.id).toBe(seededOrders.pendingOrder.id);
  });

  test("should_return_orders_by_user_for_owner", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedQuery<{ ordersByUser: unknown[] }>(GET_ORDERS_BY_USER, {
      userId: seededUsers.customer.id
    });

    const data = expectGraphQLSuccess(response);
    expect(data.ordersByUser.length).toBeGreaterThanOrEqual(1);
    data.ordersByUser.forEach(expectValidOrder);
  });
});
