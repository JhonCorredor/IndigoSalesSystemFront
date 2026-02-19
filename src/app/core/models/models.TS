export interface LoginResponse {
  token: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export interface SaleRequest {
  items: { productId: string; quantity: number }[];
}

export interface PaginatedResponse<T> {
  totalRecords: number;
  page: number;
  pageSize: number;
  totalPages: number;
  data: T[];
}