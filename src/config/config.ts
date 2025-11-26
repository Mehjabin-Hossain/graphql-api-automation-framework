import "dotenv/config";

export interface FrameworkConfig {
  graphqlUrl: string;
  responseTimeLimit: number;
  adminEmail: string;
  adminPassword: string;
}

export const config: FrameworkConfig = {
  graphqlUrl: process.env.GRAPHQL_URL ?? "http://localhost:4000/graphql",
  responseTimeLimit: Number(process.env.GRAPHQL_RESPONSE_TIME_LIMIT ?? 1500),
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@example.com",
  adminPassword: process.env.ADMIN_PASSWORD ?? "Admin123!"
};
