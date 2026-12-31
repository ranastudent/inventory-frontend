// Shapes returned by the inventory-backend API. Money and quantities arrive as Decimal strings.
export type Dec = string | number;
export type PaymentMethod = "CASH" | "BKASH" | "NAGAD" | "CARD" | "BANK" | "DUE";
export const PAYMENT_METHODS: PaymentMethod[] = ["CASH", "BKASH", "NAGAD", "CARD", "BANK", "DUE"];

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Category {
  id: string;
  name: string;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string | null;
  categoryId?: string | null;
  category?: { id: string; name: string } | null;
  unit: string;
  costPrice?: Dec;
  salePrice: Dec;
  stock: Dec;
  reorderLevel: Dec;
  active: boolean;
  lowStock?: boolean;
  trackBatch?: boolean;
  trackSerial?: boolean;
  parentId?: string | null;
  attributes?: Record<string, string> | null;
}

export interface StockMovement {
  id: string;
  type: string;
  quantity: Dec;
  unitCost?: Dec | null;
  refType?: string | null;
  refId?: string | null;
  note?: string | null;
  createdAt: string;
}

export interface Party {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  balanceDue: Dec;
  creditLimit?: Dec | null;
}

export interface LedgerEntry {
  date: string;
  type: string;
  refId: string | null;
  refNo: string | null;
  description: string;
  debit: Dec;
  credit: Dec;
  balance: Dec;
}

export interface Ledger {
  openingBalance: Dec;
  entries: LedgerEntry[];
  closingBalance: Dec;
}

export interface LineItem {
  id?: string;
  productId: string;
  product?: { id: string; name: string; sku: string; unit: string; barcode?: string | null };
  quantity: Dec;
  unitPrice?: Dec;
  unitCost?: Dec;
  total: Dec;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  customerId?: string | null;
  customer?: Party | null;
  subtotal: Dec;
  discount: Dec;
  vat: Dec;
  total: Dec;
  paid: Dec;
  due: Dec;
  profit?: Dec;
  change?: Dec;
  paymentMethod: PaymentMethod;
  note?: string | null;
  items?: LineItem[];
  _count?: { items: number };
  business?: { name: string; phone?: string | null; address?: string | null; currency?: string };
}

export interface Purchase {
  id: string;
  invoiceNo: string;
  date: string;
  supplierId?: string | null;
  supplier?: Party | null;
  subtotal: Dec;
  discount: Dec;
  total: Dec;
  paid: Dec;
  due: Dec;
  paymentMethod?: PaymentMethod;
  note?: string | null;
  items?: LineItem[];
  _count?: { items: number };
}

export interface Payment {
  id: string;
  partyType: "CUSTOMER" | "SUPPLIER";
  customerId?: string | null;
  supplierId?: string | null;
  customer?: { id: string; name: string } | null;
  supplier?: { id: string; name: string } | null;
  amount: Dec;
  method: PaymentMethod;
  note?: string | null;
  date: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "MANAGER" | "STAFF";
  active?: boolean;
  createdAt?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown> | null;
  createdAt: string;
  user?: { id: string; name: string } | null;
  userName?: string | null;
}
