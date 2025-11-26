import { ORDER_FIELDS } from "../fragments/orderFragments";

export const GET_ORDERS = `
  ${ORDER_FIELDS}
  query GetOrders {
    orders {
      ...OrderFields
    }
  }
`;

export const GET_ORDER_BY_ID = `
  ${ORDER_FIELDS}
  query GetOrderById($id: ID!) {
    order(id: $id) {
      ...OrderFields
    }
  }
`;

export const GET_ORDERS_BY_USER = `
  ${ORDER_FIELDS}
  query GetOrdersByUser($userId: ID!) {
    ordersByUser(userId: $userId) {
      ...OrderFields
    }
  }
`;
