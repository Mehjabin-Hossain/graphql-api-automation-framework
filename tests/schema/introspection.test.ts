import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { fetchSchema, findType } from "../../src/helpers/schemaHelper";

describe("Schema - Introspection", () => {
  test("should_expose_required_graphql_types", async () => {
    const schema = await fetchSchema(createAnonymousClient());

    ["User", "Product", "Order", "OrderItem", "Query", "Mutation"].forEach((typeName) => {
      expect(findType(schema, typeName).name).toBe(typeName);
    });
  });
});
