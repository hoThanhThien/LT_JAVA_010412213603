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
      "Nhân viên Kiểm soát Chất lượng & đối tác kỹ thuật kiểm tra tình trạng, chất liệu món đồ",
      "Đề xuất phương án vệ sinh phù hợp & báo giá chi tiết trước rõ ràng khi vệ sinh",
    ],
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/b1.jpg",
  },
  {
    id: 2,
    title: "Vệ Sinh Bụi Bẩn Trên Bề Mặt",
    description: [
      "Hút sạch bụi bẩn bám trên bề mặt trước khi vệ sinh bằng máy hút công suất lớn",
    ],
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/b2.png",
  },
  {
    id: 3,
    title: "Vệ Sinh Chuyên Sâu & Diệt Khuẩn",
    description: [
      "Xịt dung dịch vệ sinh lên bề mặt, dùng máy móc chuyên dụng đánh bay các vết bẩn",
      "Hút toàn bộ vết bẩn cùng dung dịch",
      "Lặp lại các bước trên nhiều lần đến khi đạt được độ sạch tối đa",
    ],
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/b3.png",
  },
  {
    id: 4,
    title: "Thổi Khô (Áp dụng vệ sinh từ 5 món trở lên)",
    description: [
      "Dùng máy thổi công suất lớn thổi khô bề mặt",
      "Có thể sử dụng ngay sau khi vệ sinh từ 3 - 5 tiếng",
    ],
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/b4.png",
  },
  {
    id: 5,
    title: "Kiểm Tra & Nghiệm Thu",
    description: [
      "Kiểm tra chất lượng xử lý đạt chuẩn",
      "Khách hàng kiểm tra & hài lòng với chất lượng xử lý",
      "Ký biên bản nghiệm thu",
    ],
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/b5.png",
  },
];

const listPrice = [
  {
    id: 1,
    title: "Giặt ghế sofa",
    description: "Vệ sinh sofa đơn, sofa băng, sofa chữ L, sofa chữ U.",
    price: "150,000đ - 490,000đ",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p1.png",
  },
  {
    id: 2,
    title: "Giặt ghế ăn, ghế văn phòng",
    description:
      "Làm sạch sâu bụi bẩn, mồ hôi và vết ố trên ghế ăn, ghế bọc nỉ, ghế văn phòng.",
    price: "Từ 50,000đ/ghế",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p2.png",
  },
  {
    id: 3,
    title: "Giặt thảm",
    description: "Giặt thảm trang trí, thảm văn phòng.",
    price: "Từ 25,000đ/m²",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p3.png",
  },
  {
    id: 4,
    title: "Giặt nệm, topper",
    description: "Vệ sinh nệm cao su / lò xo / bông ép.",
    price: "390,000đ",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p4.png",
  },
  {
    id: 5,
    title: "Gối ôm, gối nhỏ, gối sofa",
    description: "Vệ sinh gối sofa, gối giường, gối ôm, gối đệm ghế Papasan.",
    price: "Từ 50,000đ",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p5.png",
  },
  {
    id: 6,
    title: "Giặt rèm",
    description: "Giá tính theo kg. Áp dụng khi giặt rèm > 20kg.",
    price: "Từ 45,000đ/kg",
    image: "/dich-vu/ve-sinh-giat-sofa-nem-rem-tham/p6.png",
  },
];

export default function VeSinhSofa() {
  return (
    <div>
      <ServiceHeroBanner alt="Vệ sinh sofa, nệm, rèm, thảm HERAMO" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceIntroSection
          title="HERAMO - Vệ sinh sofa, nệm, rèm, thảm cao cấp 4.0"
          category="Vệ sinh sofa"
          paragraphs={[
            "HERAMO tự hào là đơn vị giặt ghế sofa, nệm, rèm, thảm cao cấp hàng đầu khu vực TP. Hồ Chí Minh. Đồ của bạn sẽ được xử lý chuyên nghiệp, bài bản theo từng loại chất liệu, kiểu dáng với dung dịch vệ sinh nhập khẩu an toàn tuyệt đối.",
            "Chúng tôi luôn đưa ra các giải pháp vệ sinh tối ưu và công khai minh bạch giá cả để khách hàng lựa chọn. Với hơn 6 năm kinh nghiệm và được tin dùng bởi hơn 136.000+ khách hàng, HERAMO cam kết mang đến trải nghiệm vượt trội và an tâm tuyệt đối.",
            "Hệ thống chuỗi cửa hàng và đội ngũ kỹ thuật viên lưu động của HERAMO sẵn sàng phục vụ tận nhà khắp TP. Hồ Chí Minh.",
          ]}
        />
        <ServiceProcessSection
          title="Quy trình vệ sinh tiêu chuẩn"
          steps={listInstructions}
        />
        <ServicePriceSection
          title="Bảng giá dịch vụ vệ sinh sofa, nệm, rèm, thảm"
          items={listPrice}
          category="Vệ sinh sofa"
        />
      </div>
    </div>
  );
}
