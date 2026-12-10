import http from "@/lib/http";
import {
  PaymentResType,
  PaymentType,
} from "@/schemaValidations/payment.schema";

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
};

export default paymentApiRequests;
