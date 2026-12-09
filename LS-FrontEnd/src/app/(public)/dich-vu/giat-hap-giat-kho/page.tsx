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
    title: "Phân Loại, Gắn Tag, Kiểm Tra, Tẩy Điểm Dơ",
    description: [
      "Bộ phận Kiểm soát Chất Lượng phân loại theo chất liệu & hướng dẫn giặt ủi từng món đồ",
      "Gắn tag định danh, chụp hình, lưu vào hệ thống của HERAMO",
      "Tẩy điểm các vết bẩn, vết ố cứng đầu trước khi đưa vào giặt hấp",
    ],
    image: "/dich-vu/giat-hap-giat-kho/b1.jpg",
  },
  {
    id: 2,
    title: "Giặt Hấp (Dry Cleaning) & Xả Vắt",
    description: [
      "Máy giặt hấp chuyên dụng, hiện đại",
      "Sử dụng dung môi giặt khô không chứa PERC thân thiện với người dùng",
    ],
    image: "/dich-vu/giat-hap-giat-kho/b2.jpg",
  },
  {
    id: 3,
    title: "Thổi Phom",
    description: ["Máy thổi phom chuyên dụng, khôi phục phom như áo mới"],
    image: "/dich-vu/giat-hap-giat-kho/b3.jpg",
  },
  {
    id: 4,
    title: "Ủi & Pressing",
    description: [
      "Ủi bằng bàn ủi hơi nước",
      "Ủi bằng máy pressing chuyên dụng",
    ],
    image: "/dich-vu/giat-hap-giat-kho/b4.jpg",
  },
  {
    id: 5,
    title: "Giao lại đồ được vệ sinh sạch thơm",
    description: [
      "Kiểm tra chất lượng xử lý đạt chuẩn",
      "Treo thẳng thớm, đóng gói kỹ lưỡng",
      "Giao đến khách hàng bằng thùng chữ U để giữ phom đồ",
    ],
    image: "/dich-vu/giat-hap-giat-kho/b5.jpg",
  },
];

const listPrice = [
  {
    id: 1,
    title: "Giặt hấp áo vest, áo dài, váy cưới",
    description: "Áo quần có chất liệu đặc biệt, họa tiết ren cườm, lông vũ",
    price: "Từ 80,000đ - 210,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p1.png",
  },
  {
    id: 2,
    title: "Giặt hấp sơ mi, áo khoác",
    description: "Áo thun, sơ mi, áo khoác và quần tây, jean.",
    price: "Từ 70,000đ - 200,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p2.png",
  },
  {
    id: 3,
    title: "Giặt hấp chăn mền, thú nhồi bông",
    description:
      "Dung dịch giặt khô an toàn cho sức khỏe cả gia đình, sạch sâu diệt khuẩn, hương thơm dễ chịu.",
    price: "Từ 60,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p3.jpg",
  },
  {
    id: 4,
    title: "Vệ sinh túi xách, balo, vali",
    description:
      "Chăm sóc toàn diện ví da, túi da cao cấp bởi thợ thủ công tay nghề chuyên nghiệp.",
    price: "Từ 100,000đ - 500,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p4.png",
  },
  {
    id: 5,
    title: "Giặt hấp các bộ đồ đặc biệt",
    description:
      "Các loại đồ đặc biệt như găng tay boxing, áo quần mô tô, trang phục Kimono, Hanbok v.v...",
    price: "Từ 170,000đ - 300,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p5.png",
  },
  {
    id: 6,
    title: "Giặt hấp các phụ kiện khác",
    description:
      "Giặt khô, chăm sóc tỉ mỉ từng chi tiết các phụ kiện đi kèm như cà vạt, dây nịt, khăn choàng cổ, mũ nón v.v...",
    price: "Từ 45,000đ - 120,000đ",
    image: "/dich-vu/giat-hap-giat-kho/p6.png",
  },
];

export default function GiatHap() {
  return (
    <div>
      <ServiceHeroBanner alt="Giặt hấp giặt khô HERAMO" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceIntroSection
          title="HERAMO - Giặt hấp giặt khô cao cấp 4.0"
          category="Giặt hấp"
          paragraphs={[
            "HERAMO - Địa chỉ tin cậy cho dịch vụ giặt hấp giặt khô hàng đầu tại TP. Hồ Chí Minh. Với hơn 7 năm kinh nghiệm, 10 chi nhánh và được tin dùng bởi hơn 136.000+ khách hàng, chúng tôi cam kết mang đến cho bạn trải nghiệm khác biệt - hoàn toàn tiện lợi, chất lượng vượt trội và an tâm tuyệt đối.",
            "Quần áo của bạn sẽ được chăm sóc bằng quy trình giặt khô đúng chuẩn với trang thiết bị máy móc hiện đại, xử lý riêng biệt cho từng chất liệu và sử dụng dung môi giặt khô cao cấp nhập khẩu nhằm đảm bảo quần áo sạch thơm và giữ nguyên form dáng.",
            "HERAMO tự hào là đơn vị tiên phong ứng dụng công nghệ 4.0 để cách mạng hóa trải nghiệm giặt ủi, vệ sinh truyền thống với hệ thống 10 chi nhánh khắp TP. Hồ Chí Minh.",
          ]}
        />
        <ServiceProcessSection
          title="Quy trình giặt hấp, giặt khô tiêu chuẩn"
          steps={listInstructions}
        />
        <ServicePriceSection
          title="Bảng giá dịch vụ giặt hấp"
          items={listPrice}
          category="Giặt hấp"
        />
      </div>
    </div>
  );
}
