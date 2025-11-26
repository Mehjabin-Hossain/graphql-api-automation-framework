import { ORDER_FIELDS } from "../fragments/orderFragments";

export const CREATE_ORDER = `
  ${ORDER_FIELDS}
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      ...OrderFields
    }
  }
`;

export const UPDATE_ORDER_STATUS = `
  ${ORDER_FIELDS}
  mutation UpdateOrderStatus($id: ID!, $status: OrderStatus!) {
    updateOrderStatus(id: $id, status: $status) {
      ...OrderFields
    }
  }
`;

export const CANCEL_ORDER = `
  ${ORDER_FIELDS}
  mutation CancelOrder($id: ID!) {
    cancelOrder(id: $id) {
      ...OrderFields
    }
  }
`;
