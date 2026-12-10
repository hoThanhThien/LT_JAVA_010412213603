"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.css";
import { Swiper as SwiperCore } from "swiper/types";
import Image from "next/image";
import { useState } from "react";
import { useAuthStore } from "@/lib/zustand";
import { useAccountMe } from "@/queries/useAccount";
import { useCreateConsultationMutation } from "@/queries/useConsultation";
import { ConsultationItemType } from "@/schemaValidations/consultation.schema";
import { handleErrorApi } from "@/lib/utils";
import { toast } from "react-toastify";
import { ArrowRight, CheckCircle2, Edit3, PhoneCall, UserCheck } from "lucide-react";

const customerComments = [
  {
    name: "Anh Đỗ Thuận",
    role: "Sinh viên",
    avatar: "/home/HP1.jpg",
    quote:
      "Cả nhà mình đều xài app HERAMO để giặt hấp vest cho bố, vệ sinh sofa cho mẹ, giặt giày cho chị em mình. Dịch vụ nào cũng đều rất chất lượng và nhân viên hỗ trợ nhiệt tình. Strongly recommend!",
  },
  {
    name: "Chị Ngọc Châu",
    role: "Food Specialist",
    avatar: "/home/HP2.jpg",
    quote:
      "Lần đầu tiên mình thấy có app để đặt vệ sinh giày, tò mò thử và mê luôn. Đặt dịch vụ cực nhanh, phục vụ cực nhiệt tình và chất lượng cực khiến mình hài lòng. Mình đã giới thiệu cho bạn cùng xài luôn.",
  },
  {
    name: "Chị Tố Trâm",
    role: "Giảng viên",
    avatar: "/home/HP3.jpg",
    quote:
      "Từ trước đến giờ đồ nào cần giặt hấp khô là tôi gọi cho HERAMO, giặt rất sạch, rất chuyên nghiệp và nhân viên lịch sự. Nếu bạn hay mặc đồ hiệu, chất liệu cao cấp cứ gửi HERAMO là yên tâm nhé!",
  },
  {
    name: "Chị Hà Xuyên",
    role: "Chủ shop Online",
    avatar: "/home/HP4.jpg",
    quote:
      "Ứng dụng HERAMO như gắn liền với chuyện tình của tụi mình, giày đôi, đồ đôi, gấu bông hay bất kỳ đồ đạc gì anh ấy tặng mình cũng chỉ giao cho HERAMO vệ sinh, rất an tâm. Cảm ơn HERAMO nhé!",
  },
  {
    name: "Chị Nguyễn Hồng",
    role: "Quản lý",
    avatar: "/home/HP5.jpg",
    quote:
      "Công ty mình có một phòng chuyên dùng để đón khách rất lớn, bao nhiêu ghế đệm lưng, thảm… team mình tháng nào cũng đặt app HERAMO. Hiệu quả thì miễn bàn, thơm tho sạch sẽ. Rất tiện lợi & an tâm.",
  },
];

export default function Comment() {
  const { isAuth, setOpenOrder, setBookingPreset } = useAuthStore();
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [draftPhoneInput, setDraftPhoneInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [editingAccountInfo, setEditingAccountInfo] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submittedConsultation, setSubmittedConsultation] =
    useState<ConsultationItemType | null>(null);

  const { data: meData } = useAccountMe(isAuth);
  const account = meData?.payload?.data?.account;
  const isLoggedCustomer = Boolean(isAuth && account);
  const hasCompleteAccountInfo = Boolean(
    isLoggedCustomer && account?.username?.trim() && /^0\d{9}$/.test(account?.phone ?? "")
  );

  const resolvedName = nameTouched
    ? customerName
    : isLoggedCustomer
      ? (account?.username ?? "")
      : customerName;
  const resolvedPhone = phoneTouched
    ? draftPhoneInput
    : isLoggedCustomer
      ? (account?.phone ?? "")
      : draftPhoneInput;

  const consultationMutation = useCreateConsultationMutation();
  const showInputs = !hasCompleteAccountInfo || editingAccountInfo;

  const handleOpenFullOrder = () => {
    setBookingPreset({
      name: resolvedName.trim(),
      phone: resolvedPhone.trim(),
    });
    setOpenOrder(true);
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = resolvedName.trim();
    const cleanPhone = resolvedPhone.trim();
    const nextErrors: { name?: string; phone?: string } = {};

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập tên để HERAMO liên hệ";
    }
    if (!/^0\d{9}$/.test(cleanPhone)) {
      nextErrors.phone = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0";
    }
    if (nextErrors.name || nextErrors.phone) {
      setErrors(nextErrors);
      if (hasCompleteAccountInfo && !editingAccountInfo) {
        setEditingAccountInfo(true);
      }
      return;
    }

    setErrors({});
    try {
      const res = await consultationMutation.mutateAsync({
        customerName: cleanName,
        phone: cleanPhone,
        note: noteInput.trim() || undefined,
      });
      setSubmittedConsultation(res.payload.data);
      setNoteInput("");
      toast.success(res.payload.message);
    } catch (error) {
      handleErrorApi({ error });
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 items-center">
      <div className="min-w-0">
        <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 leading-tight">
          Khách hàng nói gì về <span className="text-main">HERAMO</span>?
        </div>
        <Swiper
          grabCursor={true}
          onSlideChange={(s) => setActiveIndex(s.realIndex)}
          onSwiper={setSwiper}
        >
          {customerComments.map((item) => (
            <SwiperSlide key={item.name}>
              <div className="flex items-start gap-4 text-base sm:text-lg lg:text-xl">
                <Image
                  src="/quote.svg"
                  alt="quote"
                  width={48}
                  height={48}
                  className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 mt-1"
                />
                <div>
                  <p className="leading-relaxed text-gray-700">{item.quote}</p>
                  <div className="font-bold mt-5 text-gray-900">{item.name}</div>
                  <div className="mt-1 text-sm sm:text-base text-gray-500">
                    {item.role}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="flex flex-wrap gap-3 sm:gap-5 mt-8">
          {customerComments.map((item, idx) => (
            <button
              key={item.name}
              type="button"
              aria-label={`Xem đánh giá của ${item.name}`}
              onClick={() => swiper?.slideTo(idx)}
              className={`cursor-pointer rounded-full transition-all ${
                activeIndex === idx
                  ? "opacity-100 ring-2 ring-main ring-offset-2"
                  : "opacity-45 hover:opacity-75"
              }`}
            >
              <Image
                src={item.avatar}
                alt={item.name}
                width={64}
                height={64}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="bg-white rounded-3xl sm:rounded-4xl shadow-xl border border-gray-100 py-8 px-6 sm:py-10 sm:px-10 space-y-5">
          <div className="font-bold text-center text-2xl sm:text-3xl">
            ĐẶT DỊCH VỤ
          </div>
          <div className="text-center mx-auto text-sm max-w-sm text-gray-500">
            Khách hàng vãng lai có thể đặt nhanh không cần đăng nhập — chuyên
            viên HERAMO sẽ liên hệ trong vòng 15 phút để hỗ trợ chi tiết.
          </div>

          {submittedConsultation ? (
            <div className="rounded-2xl border border-green-200 bg-green-50/80 p-5 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="text-base font-bold text-green-900">
                Đã tiếp nhận yêu cầu tư vấn #{submittedConsultation.id}
              </div>
              <p className="text-sm text-green-800 leading-relaxed">
                Cảm ơn <strong>{submittedConsultation.customerName}</strong>!
                Chuyên viên HERAMO sẽ liên hệ tới số{" "}
                <strong>{submittedConsultation.phone}</strong> trong vòng 15
                phút.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={handleOpenFullOrder}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[28px] bg-main hover:bg-hover px-5 py-2.5 text-sm font-bold text-black cursor-pointer transition-colors"
                >
                  Chọn cửa hàng & thanh toán ngay
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedConsultation(null)}
                  className="inline-flex items-center justify-center rounded-[28px] border border-zinc-300 bg-white hover:bg-zinc-50 px-5 py-2.5 text-sm font-semibold text-zinc-700 cursor-pointer transition-colors"
                >
                  Gửi yêu cầu khác
                </button>
              </div>
            </div>
          ) : (
            <form
              className="space-y-4"
              noValidate
              onSubmit={handleQuickSubmit}
            >
              {hasCompleteAccountInfo && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
                      <UserCheck className="h-4 w-4 text-amber-700 shrink-0" />
                      Đã điền sẵn từ tài khoản
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingAccountInfo((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {editingAccountInfo
                        ? "Dùng thông tin tài khoản"
                        : "Cần sửa thông tin?"}
                    </button>
                  </div>
                  {!editingAccountInfo && (
                    <div className="text-xs sm:text-sm text-gray-700">
                      <span className="font-semibold text-gray-900">
                        {resolvedName}
                      </span>{" "}
                      • <span className="font-semibold">{resolvedPhone}</span>
                    </div>
                  )}
                </div>
              )}

              {showInputs && (
                <>
                  <div>
                    <label
                      htmlFor="quick-order-name"
                      className="block text-sm font-medium text-gray-900"
                    >
                      Cho HERAMO xin tên của bạn nhé{" "}
                      {!isLoggedCustomer && <span className="text-red-500">*</span>}
                    </label>
                    <div className="mt-1.5">
                      <input
                        id="quick-order-name"
                        type="text"
                        value={resolvedName}
                        onChange={(e) => {
                          setNameTouched(true);
                          setCustomerName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Trần Văn A"
                        className="block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#ffbb00] focus:ring-2 focus:ring-[#ffbb00]/30 focus:outline-none"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quick-order-phone"
                      className="block text-sm font-medium text-gray-900"
                    >
                      Số điện thoại HERAMO có thể liên hệ là{" "}
                      {!hasCompleteAccountInfo && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <div className="mt-1.5">
                      <input
                        id="quick-order-phone"
                        type="tel"
                        value={resolvedPhone}
                        onChange={(e) => {
                          setPhoneTouched(true);
                          setDraftPhoneInput(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        placeholder="0901234567"
                        className="block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#ffbb00] focus:ring-2 focus:ring-[#ffbb00]/30 focus:outline-none"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="quick-order-note"
                  className="block text-sm font-medium text-gray-900"
                >
                  Dịch vụ quan tâm / ghi chú{" "}
                  <span className="text-xs font-normal text-gray-400">
                    (tùy chọn)
                  </span>
                </label>
                <div className="mt-1.5">
                  <input
                    id="quick-order-note"
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Ví dụ: Giặt sofa, vệ sinh giày, giao buổi chiều..."
                    className="block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#ffbb00] focus:ring-2 focus:ring-[#ffbb00]/30 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={consultationMutation.isPending}
                className="w-full inline-flex items-center justify-center gap-2 bg-main hover:bg-hover text-black text-base sm:text-lg px-6 py-3 rounded-[28px] font-bold cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <PhoneCall className="h-4 w-4" />
                {consultationMutation.isPending
                  ? "Đang gửi thông tin..."
                  : "ĐẶT DỊCH VỤ NGAY"}
              </button>

              <button
                type="button"
                onClick={handleOpenFullOrder}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-[28px] border border-zinc-200 bg-zinc-50 hover:border-black hover:bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-zinc-800 cursor-pointer transition-colors"
              >
                Hoặc chọn cửa hàng, dịch vụ & thanh toán ngay
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="text-xs text-center text-gray-400">
                Thông qua việc đặt dịch vụ, bạn đồng ý với các điều khoản sử dụng
                dịch vụ của chúng tôi
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
