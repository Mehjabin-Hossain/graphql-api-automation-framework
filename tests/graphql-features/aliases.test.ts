import { expectGraphQLSuccess } from "../../src/helpers/assertionHelper";
import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { seededProducts } from "../../src/test-data/staticData";

const ALIAS_QUERY = `
  query GetTwoProductsWithAliases($firstId: ID!, $secondId: ID!) {
    firstProduct: product(id: $firstId) {
      id
      name
    }
    secondProduct: product(id: $secondId) {
      id
      name
    }
  }
`;

describe("GraphQL Features - Aliases", () => {
  test("should_validate_multiple_aliases_independently", async () => {
    const response = await createAnonymousClient().sendQuery<{
      firstProduct: { id: string };
      secondProduct: { id: string };
    }>(ALIAS_QUERY, {
      firstId: seededProducts.keyboard.id,
      secondId: seededProducts.dock.id
    });

    const data = expectGraphQLSuccess(response);
    expect(data.firstProduct.id).toBe(seededProducts.keyboard.id);
    expect(data.secondProduct.id).toBe(seededProducts.dock.id);
  });
});
