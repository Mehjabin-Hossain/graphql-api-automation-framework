import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { fetchSchema, findType } from "../../src/helpers/schemaHelper";

describe("Schema - Fields", () => {
  test("should_define_required_product_fields", async () => {
    const schema = await fetchSchema(createAnonymousClient());
    const product = findType(schema, "Product");
    const fields = product.fields?.map((field) => field.name);

    expect(fields).toEqual(
      expect.arrayContaining(["id", "name", "sku", "description", "price", "stockQuantity", "status", "createdAt"])
    );
  });
});
