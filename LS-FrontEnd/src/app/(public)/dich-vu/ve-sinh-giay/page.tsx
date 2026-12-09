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
    title: "Phân Loại, Gắn Tag, Kiểm Tra",
    description: [
      "Bộ phận Kiểm soát Chất Lượng kiểm tra tình trạng, chất liệu giày",
      "Gắn tag định danh, chụp hình, lưu vào hệ thống của HERAMO",
      "Chọn dung dịch vệ sinh giày phù hợp",
    ],
    image: "/dich-vu/ve-sinh-giay/b1.jpg",
  },
  {
    id: 2,
    title: "Vệ Sinh Bên Ngoài, Bên Trong Giày",
    description: [
      "Dùng bàn chải lông siêu mềm, không làm ảnh hưởng đến chất liệu giày",
      "Dung dịch vệ sinh chuyên dụng Jason Markk, Crep Protect",
    ],
    image: "/dich-vu/ve-sinh-giay/b2.jpg",
  },
  {
    id: 3,
    title: "Vệ Sinh Đế Giày, Dây Giày",
    description: [
      "Vệ sinh kỹ phần đế giày bằng bàn chải lông mềm",
      "Ngâm dây giày trong dung dịch vệ sinh đặc biệt & vò nhẹ nhàng",
    ],
    image: "/dich-vu/ve-sinh-giay/b3.jpg",
  },
  {
    id: 4,
    title: "Hấp Khử Mùi",
    description: [
      "Hong khô giày bằng máy hấp chuyên dụng",
      "Khử mùi, diệt khuẩn bằng tia UV",
      "Giày có hương thơm vô cùng dễ chịu",
    ],
    image: "/dich-vu/ve-sinh-giay/b4.jpg",
  },
  {
    id: 5,
    title: "Kiểm Tra Chất Lượng & Đóng Gói",
    description: [
      "Kiểm tra chất lượng xử lý đạt chuẩn",
      "Độn foam để giữ form giày không biến dạng",
      "Đóng gói & giao đến khách hàng",
    ],
    image: "/dich-vu/ve-sinh-giay/b5.jpg",
  },
];

const listPrice = [
  {
    id: 1,
    title: "Vệ sinh giày toàn diện",
    description:
      "100% vệ sinh thủ công bằng dung dịch cao cấp nhập khẩu (Jason Markk, Crep Protect).",
    price: "139.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p1.jpg",
  },
  {
    id: 2,
    title: "Vệ sinh toàn diện giày da, giày tây",
    description:
      "100% giày da, giày tây được chăm sóc bởi đội ngũ kỹ thuật tâm huyết, có tay nghề cao.",
    price: "209.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p2.jpg",
  },
  {
    id: 3,
    title: "Vệ sinh toàn diện giày da lộn",
    description:
      "Chất liệu da lộn, nubuck được áp dụng phương pháp giặt giày khô với dung dịch vệ sinh chuyên dụng cao cấp.",
    price: "209.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p3.jpg",
  },
  {
    id: 4,
    title: "Giày Siêu Tốc 8H",
    description: "Xử lý cực kỳ nhanh chóng trong 8 giờ.",
    price: "249.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p4.jpg",
  },
  {
    id: 5,
    title: "Giày Cấp Tốc 24H",
    description: "Xử lý siêu nhanh trong 24 giờ.",
    price: "209.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p5.jpg",
  },
  {
    id: 6,
    title: "Giày Nhanh 48H",
    description: "Xử lý siêu nhanh trong 48 giờ.",
    price: "189.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p6.jpg",
  },
  {
    id: 7,
    title: "Vệ sinh toàn diện & tẩy ố thân giày",
    description: "Làm sạch từ 90 - 100% các vết ố vàng, ố màu trên thân giày.",
    price: "319.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p7.jpg",
  },
  {
    id: 8,
    title: "Vệ sinh toàn diện & sơn đế giày",
    description:
      "Giải pháp toàn diện nhất để khôi phục 100% tình trạng đế giày bị ố vàng, ngả màu (đặc biệt là các dòng giày Nike AF1, Adidas Boost).",
    price: "539.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p8.jpg",
  },
  {
    id: 9,
    title: "Vệ sinh toàn diện & sơn nhuộm giày",
    description:
      "Phục hồi giày cũ bằng sơn Angelus cao cấp nhập khẩu, mang đến vẻ đẹp tự nhiên và bền theo thời gian.",
    price: "639.000đ/đôi",
    image: "/dich-vu/ve-sinh-giay/p9.jpg",
  },
];

export default function VeSinhGiay() {
  return (
    <div>
      <ServiceHeroBanner alt="Vệ sinh giày HERAMO" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceIntroSection
          title="HERAMO - Vệ sinh giày, chăm sóc giày cao cấp 4.0"
          category="Vệ sinh giày"
          paragraphs={[
            "HERAMO - Thương hiệu tiên phong & dẫn đầu trong ngành vệ sinh giày, chăm sóc, spa phục hồi & sửa chữa giày tại TP. Hồ Chí Minh với hơn 7 năm kinh nghiệm, 10 chi nhánh và được tin dùng bởi hơn 136.000+ khách hàng.",
            "Mỗi đôi giày đều được chăm sóc thủ công 100% bởi đội ngũ kỹ thuật viên chuyên nghiệp cùng quy trình xử lý riêng biệt và dung dịch vệ sinh cao cấp, đảm bảo sạch hoàn toàn và không gây ảnh hưởng đến chất liệu, màu sắc, form dáng.",
            "Đặt dịch vụ ngay trên các kênh online hoặc tại hệ thống 10 cửa hàng của HERAMO và theo dõi tiến độ từng bước một cách minh bạch.",
          ]}
        />
        <ServiceProcessSection
          title="Quy trình vệ sinh giày tiêu chuẩn"
          steps={listInstructions}
        />
        <ServicePriceSection
          title="Bảng giá dịch vụ vệ sinh giày"
          items={listPrice}
          category="Vệ sinh giày"
        />
      </div>
    </div>
  );
}
