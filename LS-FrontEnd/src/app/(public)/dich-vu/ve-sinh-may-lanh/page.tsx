"use client";

import {
  ServiceHeroBanner,
  ServiceIntroSection,
  ServicePriceSection,
  ServiceProcessSection,
} from "@/components/service-detail-sections";

const listInstructions = [
  {
    id: 1,
    title: "Khảo Sát, Kiểm Tra, Báo Giá Chi Tiết",
    description: [
      "Nhân viên Kiểm soát Chất lượng & đối tác kỹ thuật kiểm tra model, tình trạng hoạt động của máy",
      "Đo ga bằng đồng hồ đo chuyên dụng",
      "Đề xuất phương án vệ sinh phù hợp & báo giá chi tiết trước khi vệ sinh",
    ],
    image: "/dich-vu/ve-sinh-may-lanh/b1.png",
  },
  {
    id: 2,
    title: "Vệ Sinh Lá Nhôm Của Giàn Lạnh",
    description: [
      "Bọc giàn lạnh bằng túi trùm chống văng nước",
      "Vệ sinh phần lá nhôm của giàn lạnh bằng vòi xịt cao áp (không để nước bắn vào phần bo mạch)",
    ],
    image: "/dich-vu/ve-sinh-may-lanh/b2.png",
  },
  {
    id: 3,
    title: "Vệ Sinh Vỏ Máy, Màng Lọc & Lau Khô",
    description: [
      "Dùng vòi cao áp xịt rửa vỏ máy, màng lọc",
      "Lau khô màng lọc, vỏ máy và lắp lại như ban đầu",
    ],
    image: "/dich-vu/ve-sinh-may-lanh/b3.png",
  },
  {
    id: 4,
    title: "Vệ Sinh Giàn Nóng (nếu tiếp cận được)",
    description: [
      "Dùng vòi cao áp xịt rửa phần lá nhôm của giàn nóng",
      "Thổi bay bụi bẩn để giàn nóng tản nhiệt tốt hơn, tiết kiệm điện",
    ],
    image: "/dich-vu/ve-sinh-may-lanh/b4.jpg",
  },
  {
    id: 5,
    title: "Kiểm Tra & Nghiệm Thu",
    description: [
      "Kiểm tra chất lượng xử lý đạt chuẩn",
      "Khách hàng kiểm tra & hài lòng với chất lượng xử lý",
      "Ký biên bản nghiệm thu",
    ],
    image: "/dich-vu/ve-sinh-may-lanh/b5.png",
  },
];

const listPrice = [
  {
    id: 1,
    title: "Máy lạnh treo tường",
    description:
      "Đa dạng công suất, model máy. Vệ sinh càng nhiều máy càng tiết kiệm. Luôn tặng kèm voucher giá trị lên đến 80,000đ áp dụng tất cả dịch vụ (cho lần tiếp theo)",
    price: "Từ 220,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p1.png",
  },
  {
    id: 2,
    title: "Máy lạnh tủ đứng",
    description:
      "Vệ sinh máy lạnh tủ đứng các model khác nhau bởi thợ tay nghề cao. Luôn tặng kèm voucher giá trị lên đến 80,000đ áp dụng tất cả dịch vụ (cho lần tiếp theo)",
    price: "600,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p2.png",
  },
  {
    id: 3,
    title: "Máy lạnh âm trần",
    description:
      "Vệ sinh máy lạnh âm trần với dụng cụ, thiết bị chuyên dụng. Luôn tặng kèm voucher giá trị lên đến 80,000đ áp dụng tất cả dịch vụ (cho lần tiếp theo)",
    price: "650,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p3.png",
  },
  {
    id: 4,
    title: "Ga R22",
    description:
      "Giá được tính cho một lần bơm. Luôn đo ga bằng đồng hồ chuyên dụng trước khi tiến hành bơm ga cho khách hàng",
    price: "650,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p4.png",
  },
  {
    id: 5,
    title: "Ga R410A",
    description:
      "Giá được tính cho một lần bơm. Luôn đo ga bằng đồng hồ chuyên dụng trước khi tiến hành bơm ga cho khách hàng",
    price: "850,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p5.png",
  },
  {
    id: 6,
    title: "Ga R32",
    description:
      "Giá được tính cho một lần bơm. Luôn đo ga bằng đồng hồ chuyên dụng trước khi tiến hành bơm ga cho khách hàng",
    price: "850,000đ",
    image: "/dich-vu/ve-sinh-may-lanh/p6.png",
  },
];

export default function VeSinhMayLanh() {
  return (
    <div>
      <ServiceHeroBanner alt="Vệ sinh máy lạnh HERAMO" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceIntroSection
          title="HERAMO - Vệ sinh máy lạnh chuyên nghiệp tại nhà 4.0"
          category="Vệ sinh máy lạnh"
          paragraphs={[
            "Dịch vụ vệ sinh, bảo dưỡng máy lạnh và bơm ga tại nhà của HERAMO giúp cải thiện chất lượng không khí, tăng tuổi thọ thiết bị và tiết kiệm điện năng cho gia đình và văn phòng.",
            "Quy trình 5 bước chuyên nghiệp với nhân viên Kiểm soát Chất lượng giám sát trực tiếp, sử dụng đồng hồ đo ga chuyên dụng và báo giá minh bạch trước khi thi công.",
          ]}
        />
        <ServiceProcessSection
          title="Quy trình dịch vụ vệ sinh máy lạnh"
          steps={listInstructions}
        />
        <ServicePriceSection
          title="Bảng giá dịch vụ vệ sinh máy lạnh"
          items={listPrice}
          category="Vệ sinh máy lạnh"
        />
      </div>
    </div>
  );
}
