import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { fetchSchema, findType } from "../../src/helpers/schemaHelper";

describe("Schema - Enums", () => {
  test("should_define_required_enum_values", async () => {
    const schema = await fetchSchema(createAnonymousClient());

    expect(findType(schema, "UserRole").enumValues?.map((value) => value.name)).toEqual(["ADMIN", "CUSTOMER"]);
    expect(findType(schema, "ProductStatus").enumValues?.map((value) => value.name)).toEqual([
      "ACTIVE",
      "INACTIVE",
      "OUT_OF_STOCK"
    ]);
    expect(findType(schema, "SortOrder").enumValues?.map((value) => value.name)).toEqual(["ASC", "DESC"]);
  });
});
