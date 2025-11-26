import { USER_FIELDS } from "../fragments/userFragments";

export const LOGIN = `
  ${USER_FIELDS}
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        ...UserFields
      }
    }
  }
`;
