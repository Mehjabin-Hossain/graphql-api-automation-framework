import { ApiGraphQLClient } from "./graphqlClient";
import { LOGIN } from "../graphql/mutations/authMutations";
import type { LoginResponse } from "../types/graphql.types";

export interface LoginData {
  login: LoginResponse;
}

export class AuthClient {
  public constructor(private readonly client: ApiGraphQLClient) {}

  public async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.client.sendMutation<LoginData>(LOGIN, { email, password });
    if (!response.data?.login) {
      throw new Error(response.errors?.[0]?.message ?? "Login failed");
    }
    return response.data.login;
  }
}
