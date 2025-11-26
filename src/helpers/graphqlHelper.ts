import { ApiGraphQLClient } from "../client/graphqlClient";
import { AuthClient } from "../client/authClient";
import { config } from "../config/config";

export const createAnonymousClient = (): ApiGraphQLClient => new ApiGraphQLClient(config.graphqlUrl);

export const createAuthenticatedClient = async (email: string, password: string): Promise<ApiGraphQLClient> => {
  const client = createAnonymousClient();
  const authClient = new AuthClient(client);
  const login = await authClient.login(email, password);
  client.setAuthToken(login.token);
  return client;
};

export const createAdminClient = (): Promise<ApiGraphQLClient> =>
  createAuthenticatedClient(config.adminEmail, config.adminPassword);

export const createCustomerClient = (): Promise<ApiGraphQLClient> =>
  createAuthenticatedClient("customer@example.com", "Customer123!");

export const createSecondCustomerClient = (): Promise<ApiGraphQLClient> =>
  createAuthenticatedClient("customer2@example.com", "Customer123!");
