import Communication from "@/components/communication";
import GiaTri from "@/components/gia-tri";
import Number from "@/components/number";
import Image from "next/image";
import Link from "next/link";

export default function VeChungToi() {
  return (
    <div className="relative overflow-x-clip">
      <section className="bg-[url('/home/bg-1.png')] bg-no-repeat bg-cover bg-top py-10 sm:py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-10">
          <div className="w-full lg:w-[46%] text-left">
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-black">
              Hệ thống nhượng quyền & ứng dụng giặt ủi vệ sinh cao cấp 4.0
            </h1>
            <p className="text-base sm:text-lg lg:text-xl mt-4 text-zinc-800 leading-relaxed">
              HERAMO tiên phong tại Việt Nam trong việc ứng dụng công nghệ 4.0
              để cách mạng hóa trải nghiệm giặt ủi & vệ sinh chỉ với một chạm
              cho hàng triệu người.
            </p>
            <p className="text-base sm:text-lg lg:text-xl mt-3 text-zinc-800 leading-relaxed">
              Được tin dùng bởi hơn 136.000+ khách hàng, chúng tôi cam kết mang
              đến cho khách hàng trải nghiệm vượt mong đợi, chất lượng vượt trội
              & tuyệt đối an tâm.
            </p>
          </div>
          <div className="w-full max-w-xl lg:w-[50%]">
            <Image
              src="/home/phone-banner-desktop.png"
              alt="Banner"
              width={700}
              height={552}
              loading="eager"
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10 mb-14 sm:mb-20">
          <div className="lg:col-span-1 text-2xl sm:text-[28px] font-bold">
            Vì sao chúng tôi xây dựng <span className="text-main">HERAMO</span>?
          </div>
          <div className="lg:col-span-3 text-gray-600 flex flex-col gap-4 leading-relaxed">
            <div>
              Vào đầu năm 2017, chúng tôi bắt gặp hình ảnh một người phụ nữ
              trước một tiệm giặt, lỉnh kỉnh đồ chợ búa trên xe với một đứa bé
              nhỏ, kèm theo là mấy bịch áo quần, chăn ga gối. Hình ảnh người phụ
              nữ vất vả xoay xở chừng ấy thứ và thêm đứa bé đã đánh mạnh vào tâm
              trí chúng tôi.
            </div>
            <div>
              Từ hôm đó, chúng tôi luôn bị thôi thúc bởi hình ảnh hàng triệu
              người mẹ, người vợ dành hết cuộc đời mình để chăm sóc cho gia đình
              của mình, họ không có thời gian cho riêng mình. Mẹ tôi là một
              trong số họ, vợ tôi cũng vậy! Thật ngạc nhiên khi biết rằng, chúng
              ta sẽ mất 6 năm dành cho những công việc giặt ủi, vệ sinh trong
              suốt quãng đời của mình.
            </div>
            <div>
              Với khát khao mang lại những giá trị tích cực cho cộng đồng, chúng
              tôi quyết định hiện thực hóa ý tưởng xây dựng một ứng dụng giặt
              ủi, vệ sinh cực kỳ tiện lợi. Chúng tôi tin rằng mọi người xứng
              đáng được tận hưởng cuộc sống thay vì dành thời gian cho những
              việc nhàm chán.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">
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
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center mt-12 sm:mt-16">
          <Image
            src="/ve-chung-toi/why_us.jpg"
            alt="Vì sao chúng tôi xây dựng HERAMO"
            width={400}
            height={250}
            className="rounded-[20px] max-w-[380px] w-full h-auto object-cover shadow-sm"
          />
          <Image
            src="/ve-chung-toi/su_menh.jpg"
            alt="Sứ mệnh của HERAMO"
            width={400}
            height={250}
            className="rounded-[20px] max-w-[380px] w-full h-auto object-cover shadow-sm"
          />
        </div>
      </div>
      <div>
        <GiaTri />
      </div>
      <div>
        <Number />
      </div>
      <div className="mt-8">
        <Communication />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10 mb-14 sm:mb-20">
          <div className="lg:col-span-1 text-2xl sm:text-[28px] font-bold">
            Tầm nhìn
          </div>
          <div className="lg:col-span-3 text-gray-600 leading-relaxed">
            Trong 10 năm tới, HERAMO sẽ trở thành một trong những nền tảng
            công nghệ & nhượng quyền dịch vụ về đời sống (lifestyle) & nhà cửa
            (home service) lớn nhất Đông Nam Á - giúp đỡ hàng chục triệu khách
            hàng các công việc giặt ủi, vệ sinh không gian sống, chăm sóc gia
            đình để họ có thêm thật nhiều thời gian dành cho những người thân
            yêu, trải nghiệm hạnh phúc trọn vẹn và nâng cao chất lượng cuộc
            sống.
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center mt-12 sm:mt-16">
          <Image
            src="/ve-chung-toi/tam_nhin.jpg"
            alt="Tầm nhìn HERAMO"
            width={400}
            height={250}
            className="rounded-[20px] max-w-[380px] w-full h-auto object-cover shadow-sm"
          />
          <Image
            src="/ve-chung-toi/cot_loi.jpg"
            alt="Giá trị cốt lõi HERAMO"
            width={400}
            height={250}
            className="rounded-[20px] max-w-[380px] w-full h-auto object-cover shadow-sm"
          />
        </div>
      </div>
      <div className="bg-main py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col justify-center items-center md:items-start text-center md:text-left">
            <div className="text-2xl sm:text-[28px] font-bold mb-6">
              Cơ hội nghề nghiệp
            </div>
            <Link
              href="/tuyen-dung"
              className="inline-flex items-center gap-2 bg-transparent hover:bg-black hover:text-white border-2 border-black px-8 py-2.5 rounded-[28px] font-bold transition-colors"
            >
              Tới trang tuyển dụng
              <Image
                src="/arrow.svg"
                alt="Arrow"
                width={20}
                height={20}
                className="w-5 h-auto"
              />
            </Link>
          </div>
          <div className="flex justify-center items-center">
            <Image
              src="/ve-chung-toi/job.png"
              alt="Cơ hội nghề nghiệp HERAMO"
              width={246}
              height={295}
              className="w-[200px] sm:w-[246px] h-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
