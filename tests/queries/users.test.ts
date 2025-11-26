import { GET_USER_BY_EMAIL, GET_USER_BY_ID, GET_USERS } from "../../src/graphql/queries/userQueries";
import { expectGraphQLSuccess, expectValidUser } from "../../src/helpers/assertionHelper";
import { createAdminClient, createCustomerClient } from "../../src/helpers/graphqlHelper";
import { seededUsers } from "../../src/test-data/staticData";

describe("Queries - Users", () => {
  test("should_return_all_users_for_admin", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery<{ users: unknown[] }>(GET_USERS);

    const data = expectGraphQLSuccess(response);
    expect(data.users.length).toBeGreaterThanOrEqual(3);
    data.users.forEach(expectValidUser);
  });

  test("should_return_user_by_id_for_self", async () => {
    const client = await createCustomerClient();

    const response = await client.sendAuthenticatedQuery<{ user: unknown }>(GET_USER_BY_ID, {
      id: seededUsers.customer.id
    });

    const data = expectGraphQLSuccess(response);
    const user = expectValidUser(data.user);
    expect(user.email).toBe(seededUsers.customer.email);
  });

  test("should_return_user_by_email_for_admin", async () => {
    const client = await createAdminClient();

    const response = await client.sendAuthenticatedQuery<{ userByEmail: unknown }>(GET_USER_BY_EMAIL, {
      email: seededUsers.customer.email
    });

    const data = expectGraphQLSuccess(response);
    const user = expectValidUser(data.userByEmail);
    expect(user.id).toBe(seededUsers.customer.id);
  });
});
