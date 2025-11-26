import { CREATE_USER, DELETE_USER, REGISTER_USER, UPDATE_USER } from "../../src/graphql/mutations/userMutations";
import { expectGraphQLSuccess, expectValidUser } from "../../src/helpers/assertionHelper";
import { createAdminClient, createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { createRandomRegisterUser, createRandomUser } from "../../src/test-data/factories/userFactory";

describe("Mutations - Users", () => {
  test("should_register_user_successfully", async () => {
    const client = createAnonymousClient();
    const input = createRandomRegisterUser();

    const response = await client.sendMutation<{ registerUser: unknown }>(REGISTER_USER, { input });

    const data = expectGraphQLSuccess(response);
    const user = expectValidUser(data.registerUser);
    expect(user.email).toBe(input.email);
    expect(user.role).toBe("CUSTOMER");
  });

  test("should_allow_admin_to_create_update_and_delete_user", async () => {
    const client = await createAdminClient();
    const input = createRandomUser({ role: "CUSTOMER" });

    const createResponse = await client.sendAuthenticatedMutation<{ createUser: { id: string; email: string } }>(
      CREATE_USER,
      { input }
    );
    const created = expectGraphQLSuccess(createResponse).createUser;

    const updateResponse = await client.sendAuthenticatedMutation<{ updateUser: unknown }>(UPDATE_USER, {
      id: created.id,
      input: { firstName: "Updated" }
    });
    expect(expectValidUser(expectGraphQLSuccess(updateResponse).updateUser).firstName).toBe("Updated");

    const deleteResponse = await client.sendAuthenticatedMutation<{ deleteUser: boolean }>(DELETE_USER, {
      id: created.id
    });
    expect(expectGraphQLSuccess(deleteResponse).deleteUser).toBe(true);
  });
});
