"use client";

import Founder from "@/components/founder";
import Image from "next/image";
import Communication from "@/components/communication";
import Stores from "@/components/stores";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CircleCheck, CircleX } from "lucide-react";
import Number from "@/components/number";
import FounderComment from "@/components/founder-comment";
import Services from "@/components/services";
import FAQ from "@/components/faq";
import Link from "next/link";
import ButtonMessage from "@/components/ui/buttonMessage";

export default function NhuongQuyen() {
  return (
    <div className="relative overflow-x-clip">
      <section className="bg-[url('/home/bg-1.png')] bg-no-repeat bg-cover bg-top py-10 sm:py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row justify-center items-center gap-10">
          <div className="w-full lg:w-[52%] text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-black">
              Nhượng quyền công nghệ giặt ủi vệ sinh cao cấp 4.0 có vốn đầu tư
              thấp nhất Việt Nam
            </h1>
            <p className="text-base sm:text-xl lg:text-2xl mt-4 text-zinc-800 leading-relaxed">
              Hệ thống cửa hàng nhượng quyền giặt ủi, giặt hấp, giặt sấy, giặt
              giày, vệ sinh cao cấp với 10 chi nhánh tại Hồ Chí Minh. Tiết kiệm
              90% thời gian vận hành. Hoàn vốn trong 12 tháng. Được cố vấn &
              đồng xây dựng bởi chuyên gia nhượng quyền Nguyễn Phi Vân.
            </p>
            <div className="mt-8">
              <ButtonMessage
                label="ĐĂNG KÝ TƯ VẤN / ĐẶT DỊCH VỤ"
                className="bg-black hover:bg-zinc-800 text-white px-9 py-3.5 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[280px] transition-colors"
              />
            </div>
          </div>
          <div className="w-full max-w-sm lg:w-[44%] flex justify-center">
            <Image
              src="/nhuong-quyen/phone-banner-desktop.png"
              alt="Nhượng quyền HERAMO"
              width={380}
              height={584}
              className="w-full max-w-[340px] sm:max-w-[380px] h-auto mx-auto"
            />
          </div>
        </div>
      </section>
      <div>
        <Founder />
      </div>
      <div className="mt-8">
        <Communication />
      </div>
      <div>
        <Stores />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 w-full bg-[url('/nhuong-quyen/bg-desktop.png')] bg-no-repeat bg-cover rounded-3xl">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          <div className="w-full max-w-md lg:w-[45%] flex justify-center">
            <Image
              src="/nhuong-quyen/bg-desktop-2.png"
              alt="Ưu đãi nhượng quyền HERAMO"
              width={540}
              height={348}
              className="w-full h-auto"
            />
          </div>
          <div className="w-full lg:w-[55%]">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              Nhận ngay gói ưu đãi lên đến
            </div>
            <div className="text-3xl sm:text-4xl font-bold mt-1 text-black">
              30 TRIỆU ĐỒNG
            </div>
            <div className="text-base sm:text-lg mt-2 text-zinc-800">
              Khi ký kết thỏa thuận hợp tác trong tháng
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10">
              <div className="bg-white rounded-2xl p-5 pt-7 relative shadow-sm">
                <div className="text-xl sm:text-2xl font-bold">Miễn phí</div>
                <div className="text-xl sm:text-2xl font-bold text-amber-600">
                  20 triệu
                </div>
                <div className="text-sm sm:text-base mt-3 text-gray-700">
                  Gói 3 tháng tuyển dụng và đào tạo nhân sự vận hành
                </div>
                <Image
                  src="/nhuong-quyen/hat.png"
                  alt="Ưu đãi đào tạo"
                  width={84}
                  height={84}
                  className="w-16 h-16 sm:w-20 sm:h-20 absolute -top-6 right-3"
                />
              </div>
              <div className="bg-white rounded-2xl p-5 pt-7 relative shadow-sm">
                <div className="text-xl sm:text-2xl font-bold">Miễn phí</div>
                <div className="text-xl sm:text-2xl font-bold text-amber-600">
                  10 triệu
                </div>
                <div className="text-sm sm:text-base mt-3 text-gray-700">
                  Gói marketing khai trương & truyền thông điểm bán
                </div>
                <Image
                  src="/nhuong-quyen/gift.png"
                  alt="Ưu đãi marketing"
                  width={84}
                  height={84}
                  className="w-16 h-16 sm:w-20 sm:h-20 absolute -top-6 right-3"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-2xl mx-auto mt-8 text-center text-sm sm:text-base text-zinc-800">
          * Chỉ áp dụng gói marketing khai trương cho cửa hàng nhượng quyền tại
          các khu vực: Quận 5, Quận 6, Quận 8, Quận 11, Quận 12, Quận Tân Phú,
          Bình Tân.
        </div>
        <div className="flex justify-center items-center pt-8 pb-4">
          <ButtonMessage
            label="NHẬN TƯ VẤN NHƯỢNG QUYỀN"
            className="bg-black text-white hover:bg-transparent hover:text-black border-2 border-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto transition-colors"
          />
        </div>
      </div>
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-3xl sm:text-4xl font-bold text-center my-10">
          Hình ảnh đội ngũ
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Image
            src="/nhuong-quyen/hinh-anh-doi-ngu-4.jpg"
            alt="Đội ngũ HERAMO 1"
            width={400}
            height={320}
            className="w-full h-[240px] sm:h-[280px] object-cover rounded-2xl"
          />
          <Image
            src="/nhuong-quyen/hinh-anh-doi-ngu-1.jpg"
            alt="Đội ngũ HERAMO 2"
            width={400}
            height={320}
            className="w-full h-[240px] sm:h-[280px] object-cover rounded-2xl"
          />
          <Image
            src="/nhuong-quyen/hinh-anh-doi-ngu-2.jpg"
            alt="Đội ngũ HERAMO 3"
            width={400}
            height={320}
            className="w-full h-[240px] sm:h-[280px] object-cover rounded-2xl"
          />
          <Image
            src="/nhuong-quyen/hinh-anh-doi-ngu-3.jpg"
            alt="Đội ngũ HERAMO 4"
            width={400}
            height={320}
            className="w-full h-[240px] sm:h-[280px] object-cover rounded-2xl"
          />
        </div>
      </div>
      <div className="pt-16">
        <div className="text-3xl sm:text-4xl font-bold text-center mb-10 px-4">
          Vì sao nên lựa chọn mô hình nhượng quyền của HERAMO?
        </div>
        <div className="bg-[url('/nhuong-quyen/why-1.jpg')] bg-no-repeat bg-cover bg-center py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-end items-center min-h-[520px]">
          <div className="w-full max-w-5xl bg-white/95 rounded-2xl p-6 sm:p-10 flex flex-col justify-center gap-5 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Image
                src="/nhuong-quyen/target_black.svg"
                alt="target"
                width={52}
                height={52}
                className="shrink-0"
              />
              <div className="text-xl sm:text-2xl font-bold">
                Vận hành tinh gọn - chỉ cần 10% thời gian so với các mô hình
                khác
              </div>
            </div>
            <ul className="list-disc ml-5 space-y-2 text-sm sm:text-base text-gray-700">
              <li>Chỉ tập trung bán hàng, không cần vận hành tiệm giặt ủi.</li>
              <li>
                Tất cả giao dịch, quá trình xử lý được thao tác trên app. Dễ
                dàng quản trị từ xa, theo dõi báo cáo kết quả kinh doanh mọi lúc
                mọi nơi
              </li>
              <li>Vận hành đơn giản chỉ cần 1 nhân viên tư vấn / ca</li>
            </ul>
          </div>
          <div className="w-full flex justify-center items-center pt-8">
            <ButtonMessage
              label="TƯ VẤN MÔ HÌNH NÀY"
              className="bg-main hover:bg-hover text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
            />
          </div>
        </div>
      </div>
      <div className="bg-[url('/nhuong-quyen/why-2.jpg')] bg-no-repeat bg-cover bg-center py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-end items-center min-h-[520px]">
        <div className="w-full max-w-5xl bg-white/95 rounded-2xl p-6 sm:p-10 flex flex-col justify-center gap-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Image
              src="/nhuong-quyen/config.svg"
              alt="config"
              width={52}
              height={52}
              className="shrink-0"
            />
            <div className="text-xl sm:text-2xl font-bold">
              Hệ thống công nghệ độc quyền, quy trình hỗ trợ bài bản
            </div>
          </div>
          <ul className="list-disc ml-5 space-y-2 text-sm sm:text-base text-gray-700">
            <li>Công nghệ chuyên biệt giúp tăng hiệu quả, giảm rủi ro.</li>
            <li>
              Nền tảng hỗ trợ do chuyên gia nhượng quyền hàng đầu xây dựng
            </li>
            <li>Đội ngũ hỗ trợ trẻ, chuyên nghiệp, phản ứng nhanh</li>
          </ul>
        </div>
        <div className="w-full flex justify-center items-center pt-8">
          <ButtonMessage
            label="TƯ VẤN MÔ HÌNH NÀY"
            className="bg-main hover:bg-hover text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
          />
        </div>
      </div>
      <div className="bg-[url('/nhuong-quyen/why-3.jpg')] bg-no-repeat bg-cover bg-center py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-end items-center min-h-[520px]">
        <div className="w-full max-w-5xl bg-white/95 rounded-2xl p-6 sm:p-10 flex flex-col justify-center gap-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Image
              src="/nhuong-quyen/money.svg"
              alt="money"
              width={52}
              height={52}
              className="shrink-0"
            />
            <div className="text-xl sm:text-2xl font-bold">
              Mô hình nhượng quyền công nghệ có vốn đầu tư thấp nhất Việt Nam
            </div>
          </div>
          <ul className="list-disc ml-5 space-y-2 text-sm sm:text-base text-gray-700">
            <li>
              Đầu tư nhượng quyền chỉ từ 100 triệu. Hoàn vốn trong 12 tháng
            </li>
            <li>
              Không cần đầu tư máy móc, có ngay 6 dịch vụ giặt ủi, vệ sinh cao
              cấp
            </li>
            <li>
              Doanh thu trung bình gấp 4 lần các cửa hàng giặt ủi truyền thống
            </li>
          </ul>
        </div>
        <div className="w-full flex justify-center items-center pt-8">
          <ButtonMessage
            label="TƯ VẤN MÔ HÌNH NÀY"
            className="bg-main hover:bg-hover text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
          />
        </div>
      </div>
      <div className="bg-[url('/nhuong-quyen/why-4.jpg')] bg-no-repeat bg-cover bg-center py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-end items-center min-h-[520px]">
        <div className="w-full max-w-5xl bg-white/95 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg">
          <Image
            src="/nhuong-quyen/eye.svg"
            alt="eye"
            width={52}
            height={52}
            className="shrink-0"
          />
          <div className="text-xl sm:text-2xl font-bold">
            So sánh với mô hình nhượng quyền khác
          </div>
        </div>
        <div className="w-full max-w-5xl mt-6 overflow-x-auto rounded-2xl bg-white/95 shadow-lg">
          <Table className="font-semibold text-sm sm:text-base [&_td,&_th]:whitespace-normal">
            <TableHeader className="text-sm sm:text-base">
              <TableRow>
                <TableHead className="min-w-[220px]"></TableHead>
                <TableHead className="min-w-[160px] text-center bg-amber-50 font-bold text-black">
                  Giặt ủi, vệ sinh cao cấp 4.0 Heramo
                </TableHead>
                <TableHead className="min-w-[110px] text-center">
                  Kinh doanh ăn uống
                </TableHead>
                <TableHead className="min-w-[110px] text-center">
                  Cửa hàng tiện lợi
                </TableHead>
                <TableHead className="min-w-[110px] text-center">
                  Spa & làm đẹp
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              <TableRow>
                <TableCell>
                  Mô hình kinh doanh bền vững - nhu cầu không bao giờ cạn kiệt
                </TableCell>
                <TableCell className="bg-amber-50/40">
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>
                  Vận hành tinh gọn - không cần nhiều nhân lực, dễ vận hành từ xa
                </TableCell>
                <TableCell className="bg-amber-50/40">
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>
                  Hệ thống công nghệ theo dõi đơn hàng mọi lúc mọi nơi, giảm thiểu
                  rủi ro vận hành
                </TableCell>
                <TableCell className="bg-amber-50/40">
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>Đầu tư ban đầu thấp, tỷ suất sinh lời cao</TableCell>
                <TableCell className="bg-amber-50/40">
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>
                  Không lo tồn kho, không sợ kho bãi, hư hỏng, hao phí
                </TableCell>
                <TableCell className="bg-amber-50/40">
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleX className="text-red-500 mx-auto" />
                </TableCell>
                <TableCell>
                  <CircleCheck className="text-green-500 mx-auto" />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="w-full flex justify-center items-center pt-8">
          <ButtonMessage
            label="ĐĂNG KÝ NHƯỢNG QUYỀN"
            className="bg-main hover:bg-hover text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
          />
        </div>
      </div>
      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-3xl sm:text-4xl font-bold text-center">
          Mô hình nhượng quyền
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
          <div className="border border-gray-200 rounded-4xl p-6 flex flex-col gap-5 items-center text-center shadow-xs bg-white">
            <Image
              src="/nhuong-quyen/image_1.jpg"
              alt="Cửa hàng tiêu chuẩn"
              width={420}
              height={300}
              className="w-full h-[240px] object-cover rounded-2xl"
            />
            <div className="text-xl font-bold">Cửa hàng tiêu chuẩn</div>
            <div className="text-sm sm:text-base text-gray-600 space-y-1.5 leading-relaxed">
              <div>
                Diện tích tối thiểu từ 15 - 20m². Mặt tiền tối thiểu 3.5m.
              </div>
              <div>Nhân viên vận hành: 1 người / ca làm việc</div>
              <div>
                Phù hợp tại các tuyến đường chính đông dân cư hoặc khu căn hộ
                trung - cao cấp.
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-4xl p-6 flex flex-col gap-5 items-center text-center shadow-xs bg-white">
            <Image
              src="/nhuong-quyen/image_2.jpg"
              alt="Cửa hàng mặt tiền"
              width={420}
              height={300}
              className="w-full h-[240px] object-cover rounded-2xl"
            />
            <div className="text-xl font-bold">
              Cửa hàng mặt tiền / Shophouse
            </div>
            <div className="text-sm sm:text-base text-gray-600 space-y-1.5 leading-relaxed">
              <div>
                Không gian đón khách chuyên nghiệp theo bộ nhận diện chuẩn
                HERAMO.
              </div>
              <div>Hệ thống quản trị đồng bộ trên nền tảng công nghệ 4.0.</div>
              <div>
                Tối ưu khả năng nhận diện thương hiệu tại shophouse khu đô thị
                hoặc mặt tiền đường lớn.
              </div>
            </div>
          </div>
        </div>
        <div className="w-full flex justify-center items-center pt-10">
          <ButtonMessage
            label="NHẬN HỒ SƠ NHƯỢNG QUYỀN"
            className="bg-main hover:bg-hover text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
          />
        </div>
      </div>
      <div>
        <Number />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 items-center">
        <div className="min-w-0">
          <FounderComment />
        </div>
        <div className="flex justify-center">
          <Image
            src="/nhuong-quyen/double-phone.png"
            alt="Ứng dụng quản lý HERAMO"
            width={568}
            height={639}
            className="w-full max-w-[460px] h-auto"
          />
        </div>
      </div>
      <div className="pt-8">
        <Services />
      </div>
      <div>
        <FAQ />
      </div>
      <div className="bg-main py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col justify-center items-center md:items-start text-center md:text-left">
            <div className="text-xl sm:text-2xl font-bold mb-6 leading-snug">
              Tiết kiệm 90% thời gian vận hành với lợi nhuận hàng năm đến 200
              triệu
            </div>
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href="https://docs.google.com/forms/d/1Sjlp5MS6UEFGYifjnZJJ0qsUPSsiSwgke3xtUxMgB-c"
              className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold transition-colors"
            >
              ĐĂNG KÝ TƯ VẤN NGAY
            </Link>
          </div>
          <div className="flex justify-center items-center">
            <Image
              src="/nhuong-quyen/girl-bg-3.png"
              alt="Nhượng quyền HERAMO"
              width={262}
              height={250}
              className="w-[220px] sm:w-[262px] h-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
