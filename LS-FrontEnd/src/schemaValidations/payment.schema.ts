import { z } from "zod";
import { MetaSchema } from "./pagination.schema";

// Định nghĩa schema cho dữ liệu thanh toán
export const PaymentSchema = z.object({
  orderId: z.number(),
  totalAmount: z.number(),
  accountHolder: z.string(),
  bankName: z.string(),
  bankBin: z.string().nullable().optional(),
  bankDeeplinkCode: z.string().nullable().optional(),
  accountNumber: z.string(),
  transferContent: z.string(),
  paymentStatus: z.enum(["PAID", "PENDING", "CANCELLED"]),
  paymentMethod: z.string().nullable().optional(),
  confirmedBy: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
  paymentDate: z.string().nullable().optional(),
  qrCode: z.string().url(),
});

// Type được suy ra từ schema
export type PaymentType = z.infer<typeof PaymentSchema>;

export const PaymentDataSchema = z.object({
  totalAmount: z.number(),
  createdAt: z.string().datetime(),
  orderId: z.number().int().positive(),
  orderStatus: z.enum(["IN_PROGRESS", "DONE"]),
  paymentStatus: z.enum(["PAID", "PENDING", "CANCELLED"]),
});

// Schema cho toàn bộ response
export const PaymentResSchema = z.object({
  message: z.string(),
  data: PaymentDataSchema,
});

export type PaymentResType = z.infer<typeof PaymentResSchema>;

export interface DeeplinkAppType {
  app: string;
  appName: string;
  appLogo: string;
  fiName: string;
  autofill: number;
}

export interface DeeplinkInfoType {
  requestToken: string;
  deeplinkUrl: string;
}

export interface PaymentRecordType {
  id: number;
  orderId: number;
  customerName?: string | null;
  phone?: string | null;
  guestOrder?: boolean;
  laundryShopName?: string | null;
  paymentMethod: string;
  amount: number;
  status: string;
  externalTransactionId?: string | null;
  confirmedBy?: string | null;
  note?: string | null;
  paymentDate: string;
}

export interface PaymentListResType {
  message: string;
  data: {
    meta: z.infer<typeof MetaSchema>;
    result: PaymentRecordType[];
  };
}

export interface PaykitLookupResType {
  message: string;
  data: {
    accountName: string;
  };
}

export interface BankSyncResultResType {
  message: string;
  data: {
    source: string;
    fetchedCount: number;
    settledCount: number;
    settledOrderIds: number[];
    message: string;
  };
}

export interface BankLastSyncInfo {
  fromDate: string;
  toDate: string;
  createdAt: string;
}

export interface BankStoredStats {
  count: number;
  firstDate: string | null;
  lastDate: string | null;
}

export interface BankStatementAccountItem {
  accountId: string;
  accountNumber: string;
  accountName: string | null;
  latestBalance: number | null;
  latestBalanceAt: string | null;
  status: "ready" | "pending" | "error";
  errorCode: string | null;
  errorMessage: string | null;
  siblingAccountNumbers: string[];
  lastSync: BankLastSyncInfo | null;
  stored: BankStoredStats;
}

export interface BankTransactionItem {
  id: number;
  dedupKey: string;
  accountId: string;
  accountNumber: string;
  accountName: string | null;
  transactionDate: string;
  transactionDatetime: string | null;
  bookingDate: string | null;
  virtualAccountNumber: string | null;
  amount: number;
  description: string | null;
  reference: string | null;
  runningBalance: number | null;
  counterAccountNumber: string | null;
  counterAccountName: string | null;
  counterAccountBankName: string | null;
  rawJson: string;
  firstSeenAt: string;
}

export interface BankStatementSummary {
  creditCount: number;
  creditTotal: number;
  debitCount: number;
  debitTotal: number;
  openingBalance: number | null;
  closingBalance: number | null;
}

export interface BankStatementQueryData {
  transactions: BankTransactionItem[];
  accounts: BankStatementAccountItem[];
  allConfiguredAccounts: BankStatementAccountItem[];
  summary: BankStatementSummary;
  lastSync: BankLastSyncInfo | null;
  stored: BankStoredStats;
  retryAfterSeconds: number;
  totalConnections: number;
  configWarning: string | null;
}

export interface BankStatementSyncItemResult {
  accountId: string;
  ok: boolean;
  fromDate: string;
  toDate: string;
  fetched: number;
  inserted: number;
  skipped: number;
  settledOrdersCount: number;
  settledOrderIds: number[];
  errorCode: string | null;
  message: string | null;
  retryAfterSeconds: number | null;
  warning: string | null;
}

export interface BankStatementSyncData {
  results: BankStatementSyncItemResult[];
  totalFetched: number;
  totalInserted: number;
  totalSkipped: number;
  totalSettledOrders: number;
  settledOrderIds: number[];
}
