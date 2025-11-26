import { GET_ORDER_BY_ID } from "../../src/graphql/queries/orderQueries";
import { expectGraphQLSuccess, expectValidOrder } from "../../src/helpers/assertionHelper";
import { createCustomerClient } from "../../src/helpers/graphqlHelper";
import { seededOrders } from "../../src/test-data/staticData";

describe("Validation - Contract", () => {
  test("should_validate_order_contract_with_nested_user_items_and_product", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedQuery<{ order: unknown }>(GET_ORDER_BY_ID, {
      id: seededOrders.pendingOrder.id
    });

    expectValidOrder(expectGraphQLSuccess(response).order);
  });
});
