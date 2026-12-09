"use client";

import Image from "next/image";
import Link from "next/link";

const serviceItems = [
  {
    href: "/dich-vu/giat-hap-giat-kho",
    image: "/service-1.png",
    title: "Giặt hấp, giặt khô",
    description:
      "Chăm sóc tủ đồ với quy trình giặt hấp, giặt khô đúng chuẩn. Máy móc hiện đại và dung dịch chuyên dụng",
  },
  {
    href: "/dich-vu/giat-say",
    image: "/service-2.png",
    title: "Giặt sấy",
    description:
      "Giao và nhận lại đồ sạch thơm chỉ trong 24H. Giặt sấy máy riêng. Gói giặt theo tháng tiết kiệm",
  },
  {
    href: "/dich-vu/ve-sinh-giay",
    image: "/service-3.png",
    title: "Vệ sinh giày",
    description:
      "Đầy đủ các dịch vụ vệ sinh, phục hồi chuyên sâu. Chăm sóc giày toàn diện, chu đáo",
  },
  {
    href: "/dich-vu/giat-hap-giat-kho",
    image: "/service-4.png",
    title: "Vệ sinh spa túi xách",
    description:
      "Đa dạng các dịch vụ cao cấp: vệ sinh spa túi, sơn nhuộm, sửa túi, phục hồi,... Khôi phục vẻ đẹp hoàn hảo bởi các kỹ thuật viên chuyên nghiệp",
  },
  {
    href: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham",
    image: "/service-5.jpg",
    title: "Vệ sinh sofa, nệm, rèm, thảm",
    description:
      "Bảo vệ sức khỏe cả gia đình với dịch vụ vệ sinh nhà cửa định kỳ. Kỹ thuật viên chuyên nghiệp, giàu kinh nghiệm",
  },
  {
    href: "/dich-vu/ve-sinh-may-lanh",
    image: "/service-6.png",
    title: "Vệ sinh máy lạnh",
    description:
      "Cải thiện chất lượng không khí, nâng cao sức khỏe gia đình. Đầy đủ dịch vụ vệ sinh, bơm ga các dòng máy",
  },
];

export default function Services() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
      <div className="text-3xl sm:text-4xl text-center font-bold">
        Các dịch vụ tại <span className="text-main">HERAMO</span>
      </div>
      <div className="text-base sm:text-xl mt-3 mb-10 sm:mb-14 block mx-auto text-center max-w-[640px] text-gray-600">
        Đặt ngay dịch vụ tại website, mobile app hoặc tại cửa hàng của HERAMO.
        Giao nhận tận nơi, theo dõi đơn hàng & món đồ mọi lúc.
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {serviceItems.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group flex flex-col items-center justify-between rounded-[32px] border border-gray-100 bg-white p-6 text-center shadow-xs transition-all hover:border-main/60 hover:shadow-md"
          >
            <div className="w-full">
              <Image
                src={item.image}
                alt={item.title}
                width={320}
                height={180}
                sizes="(max-width: 640px) 100vw, 320px"
                className="mx-auto w-full max-w-[280px] h-[180px] object-contain"
              />
              <div className="mt-5 text-xl font-bold text-gray-900">
                {item.title}
              </div>
              <div className="mt-2 text-sm sm:text-base text-gray-600 leading-relaxed">
                {item.description}
              </div>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 bg-main group-hover:bg-hover px-8 py-3 rounded-[28px] font-bold text-black transition-colors">
              Xem chi tiết
              <Image
                src="/arrow.svg"
                alt="Arrow"
                width={20}
                height={20}
                className="w-5 h-auto"
              />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
