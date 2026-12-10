import Image from "next/image";
import StaffComment from "@/components/staff-comment";
import Communication from "@/components/communication";
import JobListings from "./job-listings";

export default function TuyenDung() {
  return (
    <div className="relative overflow-x-clip">
      <section className="bg-[url('/home/bg-1.png')] bg-no-repeat bg-cover bg-top py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-center items-center gap-8 lg:gap-16">
          <div className="w-full max-w-2xl">
            <Image
              src="/tuyen-dung/banner1.png"
              alt="Tuyển dụng HERAMO"
              width={745}
              height={300}
              className="w-full h-auto"
            />
          </div>
          <div className="w-full max-w-sm lg:w-[28%] flex flex-col gap-5">
            <div className="text-base sm:text-lg text-zinc-900 leading-relaxed">
              Hãy cùng HERAMO tạo ra những trải nghiệm tuyệt vời cho khách hàng
              và làm họ hạnh phúc!
            </div>
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 inline-block rounded-[5px] text-2xl font-bold bg-white shadow-xs">
                4
              </div>
              <div className="text-lg sm:text-xl font-bold">
                Việc làm đang chờ bạn
              </div>
            </div>
            <a
              href="#cac-vi-tri-tuyen-dung"
              className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold cursor-pointer w-full transition-colors"
            >
              XEM NGAY
            </a>
          </div>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">
          <div className="lg:col-span-1 text-2xl sm:text-[28px] font-bold">
            Chúng tôi là ai?
          </div>
          <div className="lg:col-span-3 text-gray-600 flex flex-col gap-4 leading-relaxed">
            <div>
              HERAMO - Startup tiên phong tại Việt Nam trong việc ứng dụng công
              nghệ 4.0 để cách mạng hóa trải nghiệm giặt ủi & vệ sinh chỉ với
              một chạm cho hàng triệu người.
            </div>
            <div>
              Thành lập cuối năm 2017 từ 2 nhà sáng lập, tập thể HERAMO đã phát
              triển với hơn 70 thành viên - được chuyên môn hóa thành các phòng
              ban riêng biệt đảm nhiệm các vai trò khác nhau trong hành trình
              mang lại trải nghiệm vượt trội đến với khách hàng.
            </div>
            <div>
              HERAMO tự hào khi được vinh danh TOP 3 cuộc thi Startup Wheel 2021
              - cuộc thi khởi nghiệp hàng đầu Việt Nam - một sự công nhận từ
              cộng đồng khởi nghiệp và các chuyên gia về mô hình kinh doanh tiềm
              năng và những giá trị mang lại cho cộng đồng, xã hội.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10 my-14 sm:my-20">
          <div className="lg:col-span-1 text-2xl sm:text-[28px] font-bold">
            Sứ mệnh của <span className="text-main">HERAMO</span>
          </div>
          <div className="lg:col-span-3 text-gray-600 flex flex-col gap-4 leading-relaxed">
            <div>
              HERAMO là viết tắt của HERA-MOTHER: Hera là Nữ thần Hy Lạp về Hôn
              nhân, Mẹ và Gia đình. Chúng tôi muốn mang lại hạnh phúc cho hàng
              triệu gia đình
            </div>
            <div>
              Sứ mệnh của chúng tôi chính là giải phóng mọi người khỏi gánh nặng
              giặt ủi & công việc gia đình, mang trả lại thời gian để họ có thể
              tận hưởng cuộc sống của mình.
            </div>
            <div>
              Trong 10 năm tới, ứng dụng HERAMO sẽ trở thành một trong những nền
              tảng công nghệ dịch vụ về đời sống (lifestyle) & nhà cửa (home
              service) lớn nhất Đông Nam Á - giúp đỡ hàng chục triệu khách hàng
              các công việc giặt ủi, vệ sinh không gian sống, chăm sóc gia đình
              để họ có thêm thật nhiều thời gian dành cho những người thân yêu,
              trải nghiệm hạnh phúc trọn vẹn và nâng cao chất lượng cuộc sống.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">
          <div className="lg:col-span-1 text-2xl sm:text-[28px] font-bold">
            Văn hóa công ty
          </div>
          <div className="lg:col-span-3 text-gray-600 flex flex-col gap-4 leading-relaxed">
            <div>
              Ở HERAMO, tập thể nhân viên luôn đặt trải nghiệm khách hàng làm
              trung tâm của mọi quyết định & không ngừng nỗ lực phụng sự theo 6
              giá trị cốt lõi:
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  H - HONEST (TRUNG THỰC):
                </span>{" "}
                Làm đúng những gì đã cam kết với khách hàng
              </div>
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  E - EXCELLENT (XUẤT SẮC):
                </span>{" "}
                Chỉ chấp nhận chất lượng công việc mang đến dịch vụ xuất sắc
              </div>
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  R - RESULT-ORIENTED (HƯỚNG ĐẾN KẾT QUẢ):
                </span>{" "}
                Sự hài lòng của khách hàng là thứ duy nhất đo lường thành quả
                công việc
              </div>
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  A - ACCOUNTABLE (TRÁCH NHIỆM):
                </span>{" "}
                Chịu trách nhiệm cho mọi hành động và dịch vụ mang đến khách
                hàng
              </div>
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  M - MOTIVATED (ĐỘNG LỰC):
                </span>{" "}
                Phục vụ khách hàng với nhiệt huyết, động lực cao nhất
              </div>
              <div>
                <span className="text-base sm:text-lg text-gray-800 font-semibold">
                  O - OPEN (CỞI MỞ):
                </span>{" "}
                Sẵn sàng lắng nghe mọi ý kiến phản hồi với tinh thần cầu thị và
                không ngừng cải tiến để trở nên xuất sắc hơn
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-14 sm:mt-20">
          <Image
            src="/tuyen-dung/about-us-1.jpg"
            alt="Đội ngũ HERAMO 1"
            width={343}
            height={217}
            className="rounded-[20px] w-full h-[220px] object-cover shadow-sm"
          />
          <Image
            src="/tuyen-dung/teampic-1.jpg"
            alt="Đội ngũ HERAMO 2"
            width={343}
            height={217}
            className="rounded-[20px] w-full h-[220px] object-cover shadow-sm"
          />
          <Image
            src="/tuyen-dung/teampic-3.jpg"
            alt="Đội ngũ HERAMO 3"
            width={343}
            height={217}
            className="rounded-[20px] w-full h-[220px] object-cover shadow-sm"
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-7xl mx-auto pt-14 sm:pt-20 items-center">
          <div className="min-w-0">
            <StaffComment />
          </div>
          <div className="flex justify-center">
            <Image
              src="/tuyen-dung/about-us-3.jpg"
              alt="Môi trường làm việc HERAMO"
              width={460}
              height={560}
              className="w-full max-w-[420px] h-auto rounded-3xl object-cover shadow-md"
            />
          </div>
        </div>
      </div>
      <div className="py-8">
        <Communication />
      </div>
      <section
        id="cac-vi-tri-tuyen-dung"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="font-bold text-2xl sm:text-3xl text-center">
          Các vị trí tuyển dụng
        </div>
        <JobListings />
      </section>
      <div className="bg-main flex flex-col justify-center items-center gap-5 py-12 px-4">
        <div className="text-center max-w-md text-base sm:text-lg font-medium">
          Bạn còn chờ đợi gì nữa? Gửi CV về{" "}
          <span className="font-bold">hr@heramo.com</span> hoặc nhấn nút ứng
          tuyển để liên hệ HERAMO nhé.
        </div>
        <a
          href="mailto:hr@heramo.com?subject=Ung%20tuyen%20vi%20tri%20tai%20HERAMO"
          className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
        >
          ỨNG TUYỂN NGAY
        </a>
      </div>
    </div>
  );
}
