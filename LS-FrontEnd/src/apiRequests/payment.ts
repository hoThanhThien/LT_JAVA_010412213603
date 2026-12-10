import http from "@/lib/http";
import {
  BankSyncResultResType,
  DeeplinkAppType,
  DeeplinkInfoType,
  PaykitLookupResType,
  PaymentListResType,
  PaymentRecordType,
  PaymentResType,
  PaymentType,
} from "@/schemaValidations/payment.schema";

export type PaymentStaffRole = "admin" | "storeowner" | "employee";

const paymentApiRequests = {
  get: (id: number, guestToken?: string) => {
    const query = guestToken
      ? `?guestToken=${encodeURIComponent(guestToken)}`
      : "";
    return http.get<PaymentType>(`/api/payments/info/${id}${query}`);
  },

  status: (id: number, guestToken?: string) => {
    const query = guestToken
      ? `?guestToken=${encodeURIComponent(guestToken)}`
      : "";
    return http.get<PaymentResType>(`/api/payments/status/${id}${query}`);
  },

  deeplinkApps: (os: "ios" | "android" = "android") =>
    http.get<{ message: string; data: DeeplinkAppType[] }>(
      `/api/payments/deeplink/apps?os=${os}`
    ),

  createDeeplink: (body: {
    orderId: number;
    app: string;
    guestToken?: string;
    redirectUrl?: string;
  }) =>
    http.post<{ message: string; data: DeeplinkInfoType }>(
      `/api/payments/deeplink/create`,
      body
    ),

  confirmPayment: (
    role: PaymentStaffRole,
    orderId: number,
    body: {
      paymentMethod: "CASH" | "VIETQR_BANK_TRANSFER";
      externalTransactionId?: string;
      note?: string;
    }
  ) =>
    http.post<{ message: string; data: PaymentRecordType }>(
      `/${role}/orders/${orderId}/confirm-payment`,
      body
    ),

  cancelPayment: (
    role: "admin" | "storeowner",
    orderId: number,
    note?: string
  ) => {
    const query = note ? `?note=${encodeURIComponent(note)}` : "";
    return http.post<{ message: string; data: PaymentRecordType }>(
      `/${role}/orders/${orderId}/cancel-payment${query}`,
      {}
    );
  },

  adminList: (page = 0, size = 10) =>
    http.get<PaymentListResType>(`admin/payments?page=${page}&size=${size}`),

  storeOwnerList: (page = 0, size = 10) =>
    http.get<PaymentListResType>(
      `storeowner/payments?page=${page}&size=${size}`
    ),

  paykitLookup: (
    role: "admin" | "storeowner",
    body: { bin: string; accountNumber: string }
  ) => http.post<PaykitLookupResType>(`/${role}/paykit/lookup`, body),

  bankSync: (body?: {
    simulateOrderId?: number;
    transactionId?: string;
    amount?: number;
    description?: string;
  }) => http.post<BankSyncResultResType>(`admin/payments/bank-sync`, body ?? {}),
};

export default paymentApiRequests;
