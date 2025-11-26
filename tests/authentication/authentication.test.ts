import { LOGIN } from "../../src/graphql/mutations/authMutations";
import {
  expectGraphQLErrorCode,
  expectGraphQLSuccess,
  expectValidUser
} from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { seededUsers } from "../../src/test-data/staticData";

describe("Authentication", () => {
  test("should_login_admin_and_return_dynamic_token", async () => {
    const client = createAnonymousClient();

    const response = await client.sendMutation<{ login: { token: string; user: unknown } }>(LOGIN, {
      email: seededUsers.admin.email,
      password: seededUsers.admin.password
    });

    const login = expectGraphQLSuccess(response).login;
    expect(login.token).toEqual(expect.any(String));
    expect(login.token.length).toBeGreaterThan(20);
    expect(expectValidUser(login.user).role).toBe("ADMIN");
  });

  test("should_reject_login_when_password_is_invalid", async () => {
    const client = createAnonymousClient();

    const response = await client.sendMutation(LOGIN, {
      email: seededUsers.admin.email,
      password: "WrongPassword!"
    });

    expectGraphQLErrorCode(response, "UNAUTHENTICATED");
  });
});
