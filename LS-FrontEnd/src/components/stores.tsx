"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.css";
import { Navigation, Pagination } from "swiper/modules";
import Image from "next/image";

const listStores = [
  {
    id: 1,
    address: "01 Trường Sơn, P.4, Q.Tân Bình",
    image: "/home/store_1.jpg",
  },
  {
    id: 2,
    address: "18A/71 Nguyễn Thị Minh Khai, Q.1",
    image: "/home/store_2.jpg",
  },
  {
    id: 3,
    address: "13C1 Hồ Hảo Hớn, P.Cô Giang, Q.1",
    image: "/home/store_3.jpg",
  },
  {
    id: 4,
    address: "197 Nguyễn Văn Lượng, Q.Gò Vấp",
    image: "/home/store_4.jpg",
  },
  {
    id: 5,
    address: "85 Võ Thị Sáu, P.6, Q.3",
    image: "/home/store_5.jpg",
  },
  {
    id: 6,
    address: "179B Đường 3/2, P.11, Q.10",
    image: "/home/store_6.png",
  },
  {
    id: 7,
    address: "314 Lê Văn Việt, Q.9",
    image: "/home/store_7.jpg",
  },
  {
    id: 8,
    address: "15A Đường Số 2, P.An Khánh, Thủ Đức",
    image: "/home/store_8.jpg",
  },
  {
    id: 9,
    address: "398 Hoàng Diệu, P.2, Q.4",
    image: "/home/store_9.jpg",
  },
  {
    id: 10,
    address: "PARC VILLA Đảo Đại Phước, Đồng Nai",
    image: "/home/store_10.jpg",
  },
];

export default function Stores() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-3xl sm:text-4xl text-center font-bold">
        Hệ thống 10 cửa hàng tại HCM của HERAMO
      </div>
      <div className="mt-10 sm:mt-14">
        <Swiper
          grabCursor={true}
          navigation={true}
          pagination={{ clickable: true }}
          spaceBetween={20}
          modules={[Navigation, Pagination]}
          breakpoints={{
            0: { slidesPerView: 1.15 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="!pb-12"
        >
          {listStores.map((item) => (
            <SwiperSlide key={item.id} className="!h-auto">
              <div className="h-full rounded-4xl border border-gray-200 bg-white p-5 shadow-xs flex flex-col justify-between">
                <Image
                  src={item.image}
                  alt={item.address}
                  width={260}
                  height={190}
                  className="mx-auto mb-4 w-full h-[187px] object-cover rounded-3xl"
                />
                <div className="flex items-center gap-3">
                  <span className="text-base sm:text-lg font-bold bg-main text-black rounded-full shrink-0 w-10 h-10 flex items-center justify-center">
                    {item.id}
                  </span>
                  <div className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                    {item.address}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
