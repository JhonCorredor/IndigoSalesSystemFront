export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    username: string;
    fullName: string;
    role: string;
    expiresAt: string;
  };
  timestamp: string;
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

export interface SaleDetails {
  id: string;
  date: string;
  total: number;
  items: SaleItem[];
}

export interface SaleItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PaginatedResponse<T> {
  totalRecords: number;
  page: number;
  pageSize: number;
  totalPages: number;
  data: T[];
}