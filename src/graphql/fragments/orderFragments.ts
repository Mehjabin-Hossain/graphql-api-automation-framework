export const ORDER_FIELDS = `
  fragment OrderFields on Order {
    id
    user {
      id
      email
      role
      firstName
      lastName
      status
      createdAt
    }
    items {
      id
      product {
        id
        name
        sku
        description
        price
        stockQuantity
        status
        createdAt
      }
      quantity
      unitPrice
      subtotal
    }
    totalAmount
    status
    createdAt
  }
`;
