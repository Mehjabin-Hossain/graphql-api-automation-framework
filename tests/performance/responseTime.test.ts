import { CREATE_ORDER } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { GET_ORDER_BY_ID } from "../../src/graphql/queries/orderQueries";
import { GET_PRODUCT_BY_ID, GET_PRODUCTS } from "../../src/graphql/queries/productQueries";
import { GET_USER_BY_ID } from "../../src/graphql/queries/userQueries";
import { expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAdminClient, createAnonymousClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { expectWithinConfiguredResponseTime } from "../../src/helpers/responseTimeHelper";
import { createRandomOrderInput } from "../../src/test-data/factories/orderFactory";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";
import { seededProducts, seededUsers } from "../../src/test-data/staticData";

describe("Performance - Response Time", () => {
  test("should_return_simple_product_query_within_threshold", async () => {
    const response = await createAnonymousClient().sendQuery(GET_PRODUCT_BY_ID, { id: seededProducts.keyboard.id });
    expectGraphQLSuccess(response);
    expectWithinConfiguredResponseTime(response);
  });

  test("should_return_user_lookup_within_threshold", async () => {
    const client = await createAdminClient();
    const response = await client.sendAuthenticatedQuery(GET_USER_BY_ID, { id: seededUsers.customer.id });
    expectGraphQLSuccess(response);
    expectWithinConfiguredResponseTime(response);
  });

  test("should_return_product_list_within_threshold", async () => {
    const response = await createAnonymousClient().sendQuery(GET_PRODUCTS, { page: 1, limit: 5 });
    expectGraphQLSuccess(response);
    expectWithinConfiguredResponseTime(response);
  });

  test("should_return_order_lookup_within_threshold", async () => {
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

    const lookup = await customer.sendAuthenticatedQuery(GET_ORDER_BY_ID, { id: order.id });
    expectGraphQLSuccess(lookup);
    expectWithinConfiguredResponseTime(lookup);
  });
});
