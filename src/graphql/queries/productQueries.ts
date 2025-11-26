import { PRODUCT_FIELDS } from "../fragments/productFragments";

export const PRODUCT_PAGE_FIELDS = `
  ${PRODUCT_FIELDS}
  fragment ProductPageFields on ProductPage {
    items {
      ...ProductFields
    }
    pageInfo {
      page
      limit
      totalRecords
      totalPages
      hasNextPage
      hasPreviousPage
    }
  }
`;

export const GET_PRODUCTS = `
  ${PRODUCT_PAGE_FIELDS}
  query GetProducts($page: Int, $limit: Int, $minPrice: Float, $maxPrice: Float, $status: ProductStatus, $sortBy: String, $sortOrder: SortOrder) {
    products(page: $page, limit: $limit, minPrice: $minPrice, maxPrice: $maxPrice, status: $status, sortBy: $sortBy, sortOrder: $sortOrder) {
      ...ProductPageFields
    }
  }
`;

export const GET_PRODUCT_BY_ID = `
  ${PRODUCT_FIELDS}
  query GetProductById($id: ID!) {
    product(id: $id) {
      ...ProductFields
    }
  }
`;

export const GET_PRODUCT_BY_SKU = `
  ${PRODUCT_FIELDS}
  query GetProductBySku($sku: String!) {
    productBySku(sku: $sku) {
      ...ProductFields
    }
  }
`;

export const GET_PRODUCTS_BY_STATUS = `
  ${PRODUCT_FIELDS}
  query GetProductsByStatus($status: ProductStatus!) {
    productsByStatus(status: $status) {
      ...ProductFields
    }
  }
`;
