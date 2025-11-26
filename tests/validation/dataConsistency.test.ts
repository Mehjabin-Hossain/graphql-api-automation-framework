import { AuthClient } from "../../src/client/authClient";
import { CREATE_ORDER, UPDATE_ORDER_STATUS } from "../../src/graphql/mutations/orderMutations";
import { CREATE_PRODUCT } from "../../src/graphql/mutations/productMutations";
import { REGISTER_USER } from "../../src/graphql/mutations/userMutations";
import { GET_ORDER_BY_ID } from "../../src/graphql/queries/orderQueries";
import { GET_PRODUCT_BY_ID } from "../../src/graphql/queries/productQueries";
import { expectGraphQLSuccess, expectValidOrder, expectValidProduct } from "../../src/helpers/assertionHelper";
import { createAdminClient, createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { createRandomProduct } from "../../src/test-data/factories/productFactory";
import { createRandomRegisterUser } from "../../src/test-data/factories/userFactory";

describe("Validation - Data Consistency", () => {
  test("should_complete_end_to_end_order_business_flow_consistently", async () => {
    const admin = await createAdminClient();
    const productInput = createRandomProduct({ price: 75, stockQuantity: 6 });
    const productResponse = await admin.sendAuthenticatedMutation<{ createProduct: { id: string } }>(CREATE_PRODUCT, {
      input: productInput
    });
    const productId = expectGraphQLSuccess(productResponse).createProduct.id;

    const anonymous = createAnonymousClient();
    const customerInput = createRandomRegisterUser();
    const registerResponse = await anonymous.sendMutation<{ registerUser: { id: string; email: string } }>(
      REGISTER_USER,
      { input: customerInput }
    );
    const customer = expectGraphQLSuccess(registerResponse).registerUser;

    const auth = new AuthClient(anonymous);
    const login = await auth.login(customer.email, customerInput.password);
    anonymous.setAuthToken(login.token);

    const queriedProductResponse = await anonymous.sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, {
      id: productId
    });
    const queriedProduct = expectValidProduct(expectGraphQLSuccess(queriedProductResponse).product);

    const orderResponse = await anonymous.sendAuthenticatedMutation<{ createOrder: unknown }>(CREATE_ORDER, {
      input: { items: [{ productId, quantity: 2 }] }
    });
    const order = expectValidOrder(expectGraphQLSuccess(orderResponse).createOrder);

    expect(order.user.id).toBe(customer.id);
    expect(order.items[0]?.product.id).toBe(productId);
    expect(order.items[0]?.quantity).toBe(2);
    expect(order.items[0]?.subtotal).toBe(queriedProduct.price * 2);
    expect(order.totalAmount).toBe(queriedProduct.price * 2);

    const productAfterOrderResponse = await anonymous.sendQuery<{ product: unknown }>(GET_PRODUCT_BY_ID, {
      id: productId
    });
    const productAfterOrder = expectValidProduct(expectGraphQLSuccess(productAfterOrderResponse).product);
    expect(productAfterOrder.stockQuantity).toBe(productInput.stockQuantity - 2);

    const statusResponse = await admin.sendAuthenticatedMutation<{ updateOrderStatus: unknown }>(
      UPDATE_ORDER_STATUS,
      { id: order.id, status: "CONFIRMED" }
    );
    expect(expectValidOrder(expectGraphQLSuccess(statusResponse).updateOrderStatus).status).toBe("CONFIRMED");

    const finalOrderResponse = await anonymous.sendAuthenticatedQuery<{ order: unknown }>(GET_ORDER_BY_ID, {
      id: order.id
    });
    expect(expectValidOrder(expectGraphQLSuccess(finalOrderResponse).order).status).toBe("CONFIRMED");
  });
});
