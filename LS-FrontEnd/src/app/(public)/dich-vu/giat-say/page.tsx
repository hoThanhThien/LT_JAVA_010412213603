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
    title: "Tư Vấn & Đặt Lịch Giao Nhận Tận Nơi",
    description: [
      "Khách hàng chọn gói giặt sấy / giặt ủi phù hợp (giặt lẻ, giặt combo)",
      "Chuyên viên chăm sóc khách hàng liên hệ tư vấn & đặt lịch giao nhận",
      "Shipper HERAMO đến tận nơi nhận đồ theo giờ đã hẹn",
    ],
    image: "/dich-vu/giat-say/LD-1.png",
  },
  {
    id: 2,
    title: "Kiểm Tra, Phân Loại, Tẩy Điểm Dơ",
    description: [
      "Bộ phận Kiểm soát Chất lượng phân loại theo chất liệu, màu sắc áo quần & đề xuất phương pháp giặt phù hợp",
      "Chụp hình, lưu vào hệ thống của HERAMO",
      "Tẩy điểm các vết bẩn, vết ố cứng đầu trước khi đưa vào giặt",
    ],
    image: "/dich-vu/giat-say/LD-2.png",
  },
  {
    id: 3,
    title: "Giặt & Sấy Khô",
    description: [
      "Thiết bị giặt, sấy hiện đại (đảm bảo mỗi khách một máy)",
      "Sử dụng nước giặt, nước xả từ những thương hiệu uy tín, thân thiện với người dùng",
    ],
    image: "/dich-vu/giat-say/LD-3.jpg",
  },
  {
    id: 4,
    title: "Kiểm Tra Chất Lượng, Xếp Gọn, Ủi Treo",
    description: [
      "Kiểm tra chất lượng giặt sấy đạt chuẩn",
      "Xếp gọn và đóng gói kỹ lưỡng",
      "Ủi theo yêu cầu của khách (nếu có), treo thẳng & đóng gói",
    ],
    image: "/dich-vu/giat-say/LD-4.png",
  },
  {
    id: 5,
    title: "Giao lại đồ được vệ sinh sạch thơm",
    description: ["Giao lại đồ được vệ sinh sạch thơm"],
    image: "/dich-vu/giat-say/LD-5.png",
  },
];

const listPrice = [
  {
    id: 1,
    title: "Ủi xếp",
    description: "Ủi thẳng đồ và đóng bao khi giao. Tính theo món đồ",
    price: "15,000đ",
    image: "/dich-vu/giat-say/p1.png",
  },
  {
    id: 2,
    title: "Ủi treo",
    description:
      "Ủi treo các loại áo sơ mi, quần tây, đầm váy, áo khoác. Tính theo món đồ",
    price: "Từ 30,000đ - 80,000đ",
    image: "/dich-vu/giat-say/p2.png",
  },
];

export default function GiatSay() {
  return (
    <div>
      <ServiceHeroBanner alt="Giặt sấy HERAMO" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceIntroSection
          title="HERAMO - Giặt sấy nhanh chóng, sạch thơm 4.0"
          category="Giặt sấy"
          paragraphs={[
            "Dịch vụ giặt sấy tiện lợi tại HERAMO giúp quần áo hằng ngày của bạn luôn sạch thơm chỉ trong 24 giờ với quy trình giặt & sấy máy riêng cho từng khách hàng.",
            "Chúng tôi sử dụng nước giặt, nước xả cao cấp dịu nhẹ và an toàn cho làn da, phân loại màu sắc kỹ càng và đóng gói gọn gàng trước khi giao tận tay bạn.",
            "Đặt lịch nhanh chóng qua website hoặc ứng dụng HERAMO, shipper giao nhận tận nơi khắp TP. Hồ Chí Minh từ 09:00 - 21:00 mỗi ngày.",
          ]}
        />
        <ServiceProcessSection
          title="Quy trình giặt sấy tiêu chuẩn"
          steps={listInstructions}
        />
        <ServicePriceSection
          title="Bảng giá dịch vụ giặt sấy"
          items={listPrice}
          category="Giặt sấy"
        />
      </div>
    </div>
  );
}
