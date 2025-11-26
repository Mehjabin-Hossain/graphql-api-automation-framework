export const INTROSPECTION_QUERY = `
  query IntrospectSchema {
    __schema {
      types {
        kind
        name
        fields {
          name
          args {
            name
            type {
              kind
              name
              ofType {
                kind
                name
                ofType {
                  kind
                  name
                }
              }
            }
          }
          type {
            kind
            name
            ofType {
              kind
              name
              ofType {
                kind
                name
                ofType {
                  kind
                  name
                }
              }
            }
          }
        }
        enumValues {
          name
        }
      }
    }
  }
`;
