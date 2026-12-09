"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.css";
import { Swiper as SwiperCore } from "swiper/types";
import Image from "next/image";
import { useState } from "react";
import { useAuthStore } from "@/lib/zustand";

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
  const { isAuth, setOpenAuth, setOpenOrder, setBookingPreset } =
    useAuthStore();
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [draftPhoneInput, setDraftPhoneInput] = useState("");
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
        <form
          className="bg-white rounded-3xl sm:rounded-4xl shadow-xl border border-gray-100 py-8 px-6 sm:py-10 sm:px-12 space-y-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (draftPhoneInput.trim()) {
              setBookingPreset({ phone: draftPhoneInput.trim() });
            }
            if (!isAuth) {
              setOpenAuth(true);
            } else {
              setOpenOrder(true);
            }
          }}
        >
          <div className="font-bold text-center text-2xl sm:text-3xl">
            ĐẶT DỊCH VỤ
          </div>
          <div className="text-center mx-auto text-sm max-w-sm text-gray-500">
            Sau khi quý khách gửi thông tin, chuyên viên từ HERAMO sẽ liên hệ
            trong vòng 15 phút để hỗ trợ tư vấn chi tiết
          </div>
          <div>
            <label
              htmlFor="quick-order-name"
              className="block text-sm/6 font-medium text-gray-900"
            >
              Cho HERAMO xin tên của bạn nhé *
            </label>
            <div className="mt-2">
              <input
                id="quick-order-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Trần Văn A"
                className="block w-full rounded-lg bg-white px-3 py-2.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-main sm:text-sm/6"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="quick-order-phone"
              className="block text-sm/6 font-medium text-gray-900"
            >
              Số điện thoại HERAMO có thể liên hệ là *
            </label>
            <div className="mt-2">
              <input
                id="quick-order-phone"
                type="tel"
                value={draftPhoneInput}
                onChange={(e) => setDraftPhoneInput(e.target.value)}
                placeholder="0901234567"
                className="block w-full rounded-lg bg-white px-3 py-2.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-main sm:text-sm/6"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto sm:min-w-[240px] bg-main hover:bg-hover text-black text-base sm:text-lg px-8 py-3 rounded-[28px] font-bold cursor-pointer mx-auto block transition-colors"
          >
            ĐẶT DỊCH VỤ NGAY
          </button>
          <div className="text-xs sm:text-sm text-center text-gray-400">
            Thông qua việc đặt dịch vụ, bạn đồng ý với các điều khoản sử dụng
            dịch vụ của chúng tôi
          </div>
        </form>
      </div>
    </div>
  );
}
