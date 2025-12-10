export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // In a real app, never store plain text
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  buyingPrice: number;
  sellingPrice: number;
  quantity: number;
  minStockLevel: number;
  supplier: string;
  description: string;
  image: string;
  sku: string;
  dateAdded: string;
}

export enum TransactionType {
  IN = 'STOCK_IN',
  OUT = 'STOCK_OUT',
  SALE = 'SALE',
  RETURN = 'RETURN',
  ADJUSTMENT = 'ADJUSTMENT'
}

export interface StockTransaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  handledBy: string;
  timestamp: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalAmount: number;
  timestamp: string;
  handledBy: string;
  paymentMethod: 'CASH' | 'CARD' | 'TRANSFER';
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  lowStockItems: number;
  totalSales: number;
  revenue: number;
}