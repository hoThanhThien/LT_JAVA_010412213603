"use client";

import Image from "next/image";

const stats = [
  {
    icon: "/ve-chung-toi/kh.png",
    value: "136.000+",
    label: "Số khách hàng tin yêu và lựa chọn",
  },
  {
    icon: "/ve-chung-toi/dc.png",
    value: "420.000+",
    label: "Tổng số món đồ đã từng vệ sinh chăm sóc",
  },
  {
    icon: "/ve-chung-toi/smile.png",
    value: "99.7%",
    label: "Tỉ lệ khách hàng hài lòng",
  },
  {
    icon: "/ve-chung-toi/brand.png",
    value: "100+",
    label: "Số việc làm đã tạo ra",
  },
  {
    icon: "/ve-chung-toi/tick.png",
    value: "6+",
    label: "Số năm kinh nghiệm",
  },
  {
    icon: "/ve-chung-toi/km.png",
    value: "702.500km",
    label: "Quãng đường shipper di chuyển để giao nhận",
  },
];

export default function Number() {
  return (
    <div className="bg-gray-100 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-3xl sm:text-4xl font-bold text-center mb-12 sm:mb-16">
          Những con số biết nói
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {stats.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-xs border border-gray-200/70"
            >
              <Image
                src={item.icon}
                alt={item.label}
                width={96}
                height={68}
                className="w-20 sm:w-24 h-auto shrink-0 object-contain"
              />
              <div>
                <div className="text-xl sm:text-2xl font-bold text-gray-900">
                  {item.value}
                </div>
                <div className="text-gray-600 text-sm mt-1 leading-snug">
                  {item.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
