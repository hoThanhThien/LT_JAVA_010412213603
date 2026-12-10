import http from "@/lib/http";
import {
  ConsultationListResType,
  ConsultationResType,
  ConsultationStatusType,
} from "@/schemaValidations/consultation.schema";

export interface CreateConsultationPayload {
  customerName?: string;
  phone?: string;
  note?: string;
  laundryShopId?: number;
}

const consultationApiRequests = {
  create: (body: CreateConsultationPayload) =>
    http.post<ConsultationResType>("public/consultations", body),

  adminList: (page = 0, size = 10) =>
    http.get<ConsultationListResType>(
      `admin/consultations?page=${page}&size=${size}`
    ),

  adminUpdateStatus: (id: number, status: ConsultationStatusType) =>
    http.put<ConsultationResType>(
      `admin/consultations/${id}/status?status=${status}`,
      {}
    ),

  storeOwnerList: (page = 0, size = 10) =>
    http.get<ConsultationListResType>(
      `storeowner/consultations?page=${page}&size=${size}`
    ),

  storeOwnerUpdateStatus: (id: number, status: ConsultationStatusType) =>
    http.put<ConsultationResType>(
      `storeowner/consultations/${id}/status?status=${status}`,
      {}
    ),
};

export default consultationApiRequests;
