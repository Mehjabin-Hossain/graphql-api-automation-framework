import { createAnonymousClient } from "../../src/helpers/graphqlHelper";
import { fetchSchema, findType, unwrapTypeName } from "../../src/helpers/schemaHelper";

describe("Schema - Nullability", () => {
  test("should_define_user_email_as_non_null_string", async () => {
    const schema = await fetchSchema(createAnonymousClient());
    const user = findType(schema, "User");
    const emailField = user.fields?.find((field) => field.name === "email");

    expect(emailField).toBeDefined();
    expect(unwrapTypeName(emailField!.type)).toBe("String!");
  });

  test("should_define_product_query_id_argument_as_required_id", async () => {
    const schema = await fetchSchema(createAnonymousClient());
    const query = findType(schema, "Query");
    const productField = query.fields?.find((field) => field.name === "product");
    const idArgument = productField?.args.find((arg) => arg.name === "id");

    expect(idArgument).toBeDefined();
    expect(unwrapTypeName(idArgument!.type)).toBe("ID!");
  });
});
