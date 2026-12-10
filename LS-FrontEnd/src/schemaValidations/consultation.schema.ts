import z from "zod";
import { MetaSchema } from "./pagination.schema";

export const ConsultationStatusEnum = z.enum([
  "PENDING",
  "CONTACTED",
  "COMPLETED",
]);

export type ConsultationStatusType = z.TypeOf<typeof ConsultationStatusEnum>;

export const ConsultationBodySchema = z.object({
  customerName: z.string().trim().min(1, "Vui lòng nhập tên của bạn"),
  phone: z
    .string()
    .trim()
    .regex(
      /^0\d{9}$/,
      "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0"
    ),
  note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự").optional(),
  laundryShopId: z.number().int().positive().optional(),
});

export type ConsultationBodyType = z.TypeOf<typeof ConsultationBodySchema>;

export const ConsultationItemSchema = z.object({
  id: z.number().int().positive(),
  customerName: z.string(),
  phone: z.string(),
  note: z.string().nullable().optional(),
  laundryShopId: z.number().int().positive().nullable().optional(),
  laundryShopName: z.string().nullable().optional(),
  status: ConsultationStatusEnum,
  guest: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().nullable().optional(),
});

export type ConsultationItemType = z.TypeOf<typeof ConsultationItemSchema>;

export const ConsultationResSchema = z.object({
  data: ConsultationItemSchema,
  message: z.string(),
});

export type ConsultationResType = z.TypeOf<typeof ConsultationResSchema>;

export const ConsultationListResSchema = z.object({
  data: z.object({
    meta: MetaSchema,
    result: z.array(ConsultationItemSchema),
  }),
  message: z.string(),
});

export type ConsultationListResType = z.TypeOf<typeof ConsultationListResSchema>;
