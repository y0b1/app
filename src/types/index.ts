// Auth Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  businessId: string;
  profilePhoto?: string;
  createdAt: string;
  updatedAt: string;
}

export enum UserRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  CASHIER = 'CASHIER',
  INVENTORY_STAFF = 'INVENTORY_STAFF',
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  businessName: string;
  businessType: string;
}

export interface Business {
  id: string;
  name: string;
  type: string;
  currency: string;
  taxRate: number;
  logo?: string;
  address?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: string;
  description?: string;
  image?: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  lowStockThreshold: number;
  reorderPoint: number;
  taxable: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Transaction Types
export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  price: number;
  discount?: number;
  notes?: string;
}

export interface Transaction {
  id: string;
  shiftId: string;
  employeeId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  customerId?: string;
  loyaltyPointsUsed?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  MOBILE = 'MOBILE',
  GIFT_CARD = 'GIFT_CARD',
  LOYALTY = 'LOYALTY',
}

export enum TransactionStatus {
  COMPLETED = 'COMPLETED',
  VOID = 'VOID',
  REFUNDED = 'REFUNDED',
  ON_HOLD = 'ON_HOLD',
}

// Employee Types
export interface Employee {
  id: string;
  businessId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profilePhoto?: string;
  role: UserRole;
  pin: string;
  permissions: EmployeePermission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeePermission {
  id: string;
  employeeId: string;
  permission: string;
  granted: boolean;
}

// Shift Types
export interface Shift {
  id: string;
  businessId: string;
  employeeId: string;
  startTime: string;
  endTime?: string;
  startingCash: number;
  endingCash?: number;
  variance?: number;
  status: ShiftStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export enum ShiftStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  ON_BREAK = 'ON_BREAK',
}

export interface XReading {
  id: string;
  shiftId: string;
  grossSales: number;
  discounts: number;
  refunds: number;
  netSales: number;
  transactionCount: number;
  paymentBreakdown: Record<string, number>;
  expectedCash: number;
  createdAt: string;
}

export interface ZReading {
  id: string;
  shiftId: string;
  date: string;
  grossSales: number;
  discounts: number;
  refunds: number;
  netSales: number;
  tax: number;
  transactionCount: number;
  paymentBreakdown: Record<string, number>;
  expectedCash: number;
  actualCash: number;
  variance: number;
  varianceNotes?: string;
  createdAt: string;
}

// Customer Types
export interface Customer {
  id: string;
  businessId: string;
  phone: string;
  email?: string;
  firstName: string;
  lastName: string;
  loyaltyPoints: number;
  totalSpent: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
