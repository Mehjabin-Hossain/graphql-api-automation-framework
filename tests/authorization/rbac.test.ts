import { CREATE_ORDER } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT, DELETE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { DELETE_USER } from "../../src/graphql/mutations/userMutations";
import { GET_ORDER_BY_ID } from "../../src/graphql/queries/orderQueries";
import { expectGraphQLErrorCode, expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import {
  createAdminClient,
  createAnonymousClient,
  createCustomerClient,
  createSecondCustomerClient
} from "../../src/helpers/graphqlHelper";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";
import { seededOrders, seededProducts, seededUsers } from "../../src/test-data/staticData";

describe("Authorization - RBAC", () => {
  test("should_allow_admin_to_create_product", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedMutation(CREATE_PRODUCT, {
      input: createRandomProduct()
    });

    expectGraphQLSuccess(response);
  });

  test("should_reject_product_creation_for_customer_role", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedMutation(CREATE_PRODUCT, {
      input: createRandomProduct()
    });

    expectGraphQLErrorCode(response, "FORBIDDEN");
  });

  test("should_reject_order_creation_for_anonymous_user", async () => {
    const client = createAnonymousClient();

    const response = await client.sendMutation(CREATE_ORDER, {
      input: { items: [{ productId: seededProducts.keyboard.id, quantity: 1 }] }
    });

    expectGraphQLErrorCode(response, "UNAUTHENTICATED");
  });

  test("should_reject_customer_from_deleting_another_user", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedMutation(DELETE_USER, {
      id: seededUsers.secondCustomer.id
    });

    expectGraphQLErrorCode(response, "FORBIDDEN");
  });

  test("should_reject_customer_from_viewing_another_customers_private_order", async () => {
    const client = await createSecondCustomerClient();

    const response = await client.sendAuthenticatedQuery(GET_ORDER_BY_ID, {
      id: seededOrders.pendingOrder.id
    });

    expectGraphQLErrorCode(response, "FORBIDDEN");
  });

  test("should_reject_customer_from_deleting_product", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedMutation(DELETE_PRODUCT, {
      id: seededProducts.keyboard.id
    });

    expectGraphQLErrorCode(response, "FORBIDDEN");
  });
});
