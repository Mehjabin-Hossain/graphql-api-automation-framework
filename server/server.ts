import "dotenv/config";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { authenticate, type GraphQLContext } from "./auth/auth";
import { resolvers } from "./schema/resolvers";
import { typeDefs } from "./schema/typeDefs";

export const createApolloServer = (): ApolloServer<GraphQLContext> =>
  new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    formatError: (formattedError) => ({
      message: formattedError.message,
      path: formattedError.path,
      extensions: {
        code: formattedError.extensions?.code ?? "INTERNAL_SERVER_ERROR"
      }
    })
  });

export const startServer = async (): Promise<void> => {
  const server = createApolloServer();
  const port = Number(process.env.PORT ?? 4000);

  const { url } = await startStandaloneServer(server, {
    listen: { port },
    context: async ({ req }): Promise<GraphQLContext> => ({
      currentUser: authenticate(req.headers.authorization)
    })
  });

  console.log(`GraphQL API is running at ${url}`);
};

if (require.main === module) {
  startServer().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
