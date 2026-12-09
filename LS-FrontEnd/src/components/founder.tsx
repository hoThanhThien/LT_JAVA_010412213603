"use client";

import Image from "next/image";

const listFounder = [
  {
    id: 1,
    name: "Lê Phước Phúc",
    position_1: "CEO & Founder",
    position_2: "",
    image: "/nhuong-quyen/founder_1.png",
    description:
      "15 năm kinh nghiệm quản lý cấp cao trong lĩnh vực công nghệ, chuyển đổi số; phục vụ hàng chục triệu người dùng mỗi tháng",
  },
  {
    id: 2,
    name: "Nguyễn Phi Vân",
    position_1: "Founder & Chủ tịch Go Global Holdings",
    position_2: "Cố vấn & cổ đông Heramo",
    image: "/nhuong-quyen/founder_2.png",
    description:
      "Doanh nhân, nhà đầu tư thiên thần, tác giả với hơn 25 năm kinh nghiệm trong lĩnh vực bán lẻ, nhượng quyền, tăng tốc doanh nghiệp khởi nghiệp & doanh nghiệp vừa và nhỏ",
  },
  {
    id: 3,
    name: "Huỳnh Nhật Phương",
    position_1: "COO & Co-founder",
    position_2: "",
    image: "/nhuong-quyen/founder_3.png",
    description:
      "Thạc sĩ MBA với 13 năm quản lý trong ngành dịch vụ nhà hàng, khách sạn cao cấp, lấy khách hàng làm trọng tâm",
  },
  {
    id: 4,
    name: "Nguyễn Tuấn Quỳnh",
    position_1: "Co-founder Go Global Holdings",
    position_2: "Cố vấn & cổ đông Heramo",
    image: "/nhuong-quyen/founder_4.png",
    description:
      "Doanh nhân, nhà đầu tư thiên thần và giám đốc điều hành cấp cao với hơn 30 năm kinh nghiệm trong quản lý doanh nghiệp, M&A và IPO",
  },
];

export default function Founder() {
  return (
    <div className="bg-gray-100 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center text-3xl sm:text-4xl font-bold">
          Đội ngũ sáng lập và cố vấn
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          {listFounder.map((item) => {
            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start gap-4 p-6 border border-gray-200 rounded-3xl bg-white shadow-xs"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={72}
                  height={72}
                  className="w-[72px] h-[72px] rounded-full object-cover shrink-0"
                />
                <div>
                  <div className="text-lg font-bold text-gray-900">
                    {item.name}
                  </div>
                  <div className="text-sm font-medium text-amber-700 mt-1 space-y-0.5">
                    <div>{item.position_1}</div>
                    {item.position_2 && <div>{item.position_2}</div>}
                  </div>
                  <div className="text-sm text-gray-600 mt-3 leading-relaxed">
                    {item.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
