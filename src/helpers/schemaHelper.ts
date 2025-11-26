import type { ApiGraphQLClient } from "../client/graphqlClient";
import { INTROSPECTION_QUERY } from "../graphql/queries/schemaQueries";
import { expectGraphQLSuccess } from "./assertionHelper";

export interface IntrospectionType {
  kind: string;
  name: string;
  fields?: Array<{
    name: string;
    type: IntrospectionFieldType;
    args: Array<{ name: string; type: IntrospectionFieldType }>;
  }>;
  enumValues?: Array<{ name: string }>;
}

export interface IntrospectionFieldType {
  kind: string;
  name?: string;
  ofType?: IntrospectionFieldType;
}

export interface IntrospectionData {
  __schema: {
    types: IntrospectionType[];
  };
}

export const fetchSchema = async (client: ApiGraphQLClient): Promise<IntrospectionData> => {
  const response = await client.sendQuery<IntrospectionData>(INTROSPECTION_QUERY);
  return expectGraphQLSuccess(response);
};

export const findType = (schema: IntrospectionData, typeName: string): IntrospectionType => {
  const type = schema.__schema.types.find((candidate) => candidate.name === typeName);
  if (!type) {
    throw new Error(`GraphQL type not found: ${typeName}`);
  }
  return type;
};

export const unwrapTypeName = (type: IntrospectionFieldType): string => {
  if (type.name) {
    return type.kind === "NON_NULL" ? `${type.name}!` : type.name;
  }
  if (type.ofType) {
    const nested = unwrapTypeName(type.ofType);
    return type.kind === "NON_NULL" ? `${nested}!` : nested;
  }
  return type.kind;
};
