export type ProductStatus = "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK";
export type SortOrder = "ASC" | "DESC";

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  stockQuantity: number;
  status: ProductStatus;
  createdAt: string;
}

export interface CreateProductInput {
  name: string;
  sku: string;
  description: string;
  price: number;
  stockQuantity: number;
  status?: ProductStatus;
}

export interface UpdateProductInput {
  name?: string;
  sku?: string;
  description?: string;
  price?: number;
  stockQuantity?: number;
  status?: ProductStatus;
}

export interface ProductFilterArgs {
  page?: number | null;
  limit?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  status?: ProductStatus | null;
  sortBy?: string | null;
  sortOrder?: SortOrder | null;
}
