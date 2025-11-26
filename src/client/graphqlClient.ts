import { ClientError, GraphQLClient, gql } from "graphql-request";
import { config } from "../config/config";
import type { GraphQLErrorResponse, GraphQLExecutionResult } from "../types/graphql.types";
import { logOperation } from "../utils/logger";

export type Variables = Record<string, unknown>;

const operationType = (document: string): "query" | "mutation" | "unknown" => {
  const trimmed = document.trim();
  if (trimmed.startsWith("query")) {
    return "query";
  }
  if (trimmed.startsWith("mutation")) {
    return "mutation";
  }
  return "unknown";
};

const operationName = (document: string): string => {
  const match = /(?:query|mutation)\s+([A-Za-z0-9_]+)/.exec(document);
  return match?.[1] ?? "AnonymousOperation";
};

const normalizeErrors = (errors: unknown): GraphQLErrorResponse[] | undefined => {
  if (!Array.isArray(errors)) {
    return undefined;
  }

  return errors.map((error) => {
    const candidate = error as {
      message?: string;
      path?: Array<string | number>;
      extensions?: Record<string, unknown>;
    };
    return {
      message: candidate.message ?? "Unknown GraphQL error",
      path: candidate.path,
      extensions: candidate.extensions
    };
  });
};

export class ApiGraphQLClient {
  private readonly client: GraphQLClient;

  private authToken?: string;

  public constructor(private readonly endpoint = config.graphqlUrl) {
    this.client = new GraphQLClient(endpoint);
  }

  public setAuthToken(token: string): void {
    this.authToken = token;
  }

  public clearAuthToken(): void {
    this.authToken = undefined;
  }

  public async sendQuery<TData>(
    document: string,
    variables?: Variables,
    headers: Record<string, string> = {}
  ): Promise<GraphQLExecutionResult<TData>> {
    return this.execute<TData>(document, variables, headers);
  }

  public async sendMutation<TData>(
    document: string,
    variables?: Variables,
    headers: Record<string, string> = {}
  ): Promise<GraphQLExecutionResult<TData>> {
    return this.execute<TData>(document, variables, headers);
  }

  public async sendAuthenticatedQuery<TData>(
    document: string,
    variables?: Variables
  ): Promise<GraphQLExecutionResult<TData>> {
    return this.execute<TData>(document, variables, this.authHeaders());
  }

  public async sendAuthenticatedMutation<TData>(
    document: string,
    variables?: Variables
  ): Promise<GraphQLExecutionResult<TData>> {
    return this.execute<TData>(document, variables, this.authHeaders());
  }

  private authHeaders(): Record<string, string> {
    return this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {};
  }

  private async execute<TData>(
    document: string,
    variables?: Variables,
    headers: Record<string, string> = {}
  ): Promise<GraphQLExecutionResult<TData>> {
    const startedAt = performance.now();
    const mergedHeaders = { ...headers };

    try {
      const response = await this.client.rawRequest<TData>(gql`
        ${document}
      `, variables, mergedHeaders);
      const duration = Math.round(performance.now() - startedAt);
      const result: GraphQLExecutionResult<TData> = {
        data: response.data,
        errors: normalizeErrors(response.errors),
        status: response.status,
        duration,
        headers: response.headers
      };

      logOperation(
        {
          operationName: operationName(document),
          operationType: operationType(document),
          endpoint: this.endpoint,
          duration,
          status: response.status,
          success: !result.errors?.length
        },
        mergedHeaders
      );

      return result;
    } catch (error: unknown) {
      const duration = Math.round(performance.now() - startedAt);
      if (error instanceof ClientError) {
        const status = error.response.status;
        const result: GraphQLExecutionResult<TData> = {
          data: error.response.data as TData | undefined,
          errors: normalizeErrors(error.response.errors),
          status,
          duration,
          headers: error.response.headers
        };

        logOperation(
          {
            operationName: operationName(document),
            operationType: operationType(document),
            endpoint: this.endpoint,
            duration,
            status,
            success: false
          },
          mergedHeaders
        );

        return result;
      }

      throw error;
    }
  }
}
