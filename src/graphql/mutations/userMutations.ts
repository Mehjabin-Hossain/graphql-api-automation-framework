import { USER_FIELDS } from "../fragments/userFragments";

export const REGISTER_USER = `
  ${USER_FIELDS}
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      ...UserFields
    }
  }
`;

export const CREATE_USER = `
  ${USER_FIELDS}
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      ...UserFields
    }
  }
`;

export const UPDATE_USER = `
  ${USER_FIELDS}
  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      ...UserFields
    }
  }
`;

export const DELETE_USER = `
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;
