import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { fetchSchema, findType, unwrapTypeName } from "../../src/helpers/schemaHelper";

describe("Schema - Types", () => {
  test("should_define_product_price_as_non_null_float", async () => {
    const schema = await fetchSchema(createAnonymousClient());
    const product = findType(schema, "Product");
    const priceField = product.fields?.find((field) => field.name === "price");

    expect(priceField).toBeDefined();
    expect(unwrapTypeName(priceField!.type)).toBe("Float!");
  });
});
