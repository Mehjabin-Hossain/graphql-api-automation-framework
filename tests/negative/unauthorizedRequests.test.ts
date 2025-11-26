import { CREATE_ORDER } from "../../src/graphql/mutations/orderMutations";
import { GET_USERS } from "../../src/graphql/queries/userQueries";
import { expectGraphQLErrorCode } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { seededProducts } from "../../src/test-data/staticData";

describe("Negative - Unauthorized Requests", () => {
  test("should_reject_unauthenticated_mutation", async () => {
    const response = await createAnonymousClient().sendMutation(CREATE_ORDER, {
      input: { items: [{ productId: seededProducts.keyboard.id, quantity: 1 }] }
    });

    expectGraphQLErrorCode(response, "UNAUTHENTICATED");
  });

  test("should_reject_invalid_token", async () => {
    const client = createAnonymousClient();
    client.setAuthToken("invalid-token");

    const response = await client.sendAuthenticatedQuery(GET_USERS);

    expectGraphQLErrorCode(response, "UNAUTHENTICATED");
  });

  test("should_reject_expired_simulated_token", async () => {
    const client = createAnonymousClient();
    const expiredPayload = Buffer.from(
      JSON.stringify({ userId: "1", role: "ADMIN", exp: Date.now() - 1000 })
    ).toString("base64url");
    client.setAuthToken(expiredPayload);

    const response = await client.sendAuthenticatedQuery(GET_USERS);

    expectGraphQLErrorCode(response, "UNAUTHENTICATED");
  });
});
