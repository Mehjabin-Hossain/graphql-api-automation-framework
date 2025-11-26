import { USER_FIELDS } from "../fragments/userFragments";

export const GET_USERS = `
  ${USER_FIELDS}
  query GetUsers {
    users {
      ...UserFields
    }
  }
`;

export const GET_USER_BY_ID = `
  ${USER_FIELDS}
  query GetUserById($id: ID!) {
    user(id: $id) {
      ...UserFields
    }
  }
`;

export const GET_USER_BY_EMAIL = `
  ${USER_FIELDS}
  query GetUserByEmail($email: String!) {
    userByEmail(email: $email) {
      ...UserFields
    }
  }
`;
