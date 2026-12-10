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
