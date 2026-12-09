"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.css";
import { Swiper as SwiperCore } from "swiper/types";
import Image from "next/image";
import { useState } from "react";

export default function FounderComment() {
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <div className="min-w-0">
      <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 leading-tight">
        Chia sẻ từ chuyên gia nhượng quyền
      </div>
      <Swiper
        grabCursor={true}
        onSlideChange={(s) => setActiveIndex(s.realIndex)}
        onSwiper={setSwiper}
      >
        <SwiperSlide>
          <div className="flex items-start gap-4 text-base sm:text-lg lg:text-xl">
            <Image
              src="/quote.svg"
              alt="quote"
              width={48}
              height={48}
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 mt-1"
            />
            <div>
              <div className="leading-relaxed text-gray-700">
                Nằm uống cocktail ngoài biển cũng quản trị được chi nhánh: Nền
                tảng quản trị của Heramo có đầy đủ app cho nhân viên, app cho
                chi nhánh (shop app), app cho khách hàng. Chỉ cần xài 10% thời
                gian & công sức quản trị so với mô hình truyền thống. Mô hình
                nhượng quyền công nghệ có mức đầu tư và hoàn vốn xịn sò nhất
                Việt Nam & khu vực. Đây thật sự là mô hình của tương lai.
              </div>
              <div className="font-bold mt-5 text-gray-900">
                Bà Nguyễn Phi Vân
              </div>
              <div className="mt-1 text-sm sm:text-base text-gray-500">
                Chuyên gia nhượng quyền số 1 tại Việt Nam
              </div>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="flex items-start gap-4 text-base sm:text-lg lg:text-xl">
            <Image
              src="/quote.svg"
              alt="quote"
              width={48}
              height={48}
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 mt-1"
            />
            <div>
              <div className="leading-relaxed text-gray-700">
                Heramo không ngừng xây dựng, cải tiến hệ thống công nghệ, quy
                trình dịch vụ. Quan trọng nhất là việc ứng dụng công nghệ giúp
                theo dõi mọi thao tác trong quy trình vận hành, giảm thiểu tối
                đa rủi ro và kiểm soát chặt chẽ chất lượng xử lý - một vấn đề
                sống còn trong ngành giặt ủi, vệ sinh
              </div>
              <div className="font-bold mt-5 text-gray-900">
                Ông Lê Phước Phúc
              </div>
              <div className="mt-1 text-sm sm:text-base text-gray-500">
                CEO & Co-founder chuỗi hệ thống 10 cửa hàng Heramo
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
      <div className="flex gap-5 mt-8">
        <button
          type="button"
          aria-label="Chia sẻ của Bà Nguyễn Phi Vân"
          onClick={() => swiper?.slideTo(0)}
          className={`cursor-pointer rounded-full transition-all ${
            activeIndex === 0
              ? "opacity-100 ring-2 ring-main ring-offset-2"
              : "opacity-45 hover:opacity-75"
          }`}
        >
          <Image
            src="/nhuong-quyen/founder_2.png"
            alt="Bà Nguyễn Phi Vân"
            width={64}
            height={64}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover"
          />
        </button>
        <button
          type="button"
          aria-label="Chia sẻ của Ông Lê Phước Phúc"
          onClick={() => swiper?.slideTo(1)}
          className={`cursor-pointer rounded-full transition-all ${
            activeIndex === 1
              ? "opacity-100 ring-2 ring-main ring-offset-2"
              : "opacity-45 hover:opacity-75"
          }`}
        >
          <Image
            src="/nhuong-quyen/founder_1.png"
            alt="Ông Lê Phước Phúc"
            width={64}
            height={64}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover"
          />
        </button>
      </div>
    </div>
  );
}
