"use client";

import Comment from "@/components/comment";
import Stores from "@/components/stores";
import Image from "next/image";
import Link from "next/link";
import Communication from "@/components/communication";
import Services from "@/components/services";
import DownloadApp from "@/components/dowload-app";
import { useAuthStore } from "@/lib/zustand";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ButtonOrder from "@/components/ui/buttonOrder";

function LoginPromptFromQuery() {
  const { setOpenAuth } = useAuthStore();
  const searchParams = useSearchParams();
  const reqLogin = searchParams.get("login");
  useEffect(() => {
    if (reqLogin) {
      setOpenAuth(true);
    }
  }, [reqLogin, setOpenAuth]);
  return null;
}

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <Suspense fallback={null}>
        <LoginPromptFromQuery />
      </Suspense>
      <section className="bg-[url('/home/bg-1.png')] bg-no-repeat bg-cover bg-top py-10 sm:py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-10">
          <div className="w-full lg:w-[46%] text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-black">
              Hệ thống nhượng quyền & ứng dụng giặt ủi vệ sinh cao cấp 4.0
            </h1>
            <p className="text-base sm:text-lg lg:text-xl mt-4 text-zinc-800 leading-relaxed">
              HERAMO (phát âm &quot;hê-ra-mô&quot;) ra đời từ 2017 bởi những
              chuyên gia hàng đầu trong ngành công nghệ & dịch vụ, với tầm nhìn
              trở thành công ty số một trong ngành giặt ủi vệ sinh cao cấp. Tới
              nay HERAMO đã phát triển trở thành thương hiệu dẫn đầu trong
              ngành, với 10 chi nhánh trải khắp thành phố Hồ Chí Minh, 136.000+
              khách hàng tin dùng cùng với hệ thống công nghệ mạnh mẽ. HERAMO
              cung cấp đầy đủ các dịch vụ: vệ sinh spa giày, giặt hấp đồ hiệu,
              spa túi xách, giặt ủi, vệ sinh sofa, nệm, rèm, thảm & máy lạnh.
              Chúng tôi luôn cam kết mang đến trải nghiệm tuyệt vời với chất
              lượng cao cấp, tiện lợi & tuyệt đối an tâm cho quý khách hàng.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-3 sm:max-w-md">
              <ButtonOrder className="w-full">
                <button
                  type="button"
                  className="w-full bg-white/85 hover:bg-black text-black hover:text-white text-base sm:text-lg py-3 px-6 rounded-[28px] font-bold cursor-pointer border-2 border-black transition-colors"
                >
                  ĐẶT LỊCH DỊCH VỤ NGAY
                </button>
              </ButtonOrder>
              <a
                href="#tai-ung-dung"
                className="w-full text-center text-white bg-black hover:bg-zinc-800 text-base sm:text-lg py-3 px-6 rounded-[28px] font-bold cursor-pointer border-2 border-black transition-colors"
              >
                TẢI ỨNG DỤNG
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-7">
              <a href="#tai-ung-dung" aria-label="Tải trên App Store">
                <Image
                  src="/app-store.svg"
                  alt="AppStore"
                  width={150}
                  height={45}
                  className="w-[140px] sm:w-[160px] h-auto"
                />
              </a>
              <a href="#tai-ung-dung" aria-label="Tải trên Google Play">
                <Image
                  src="/google-play.svg"
                  alt="GooglePlay"
                  width={150}
                  height={45}
                  className="w-[140px] sm:w-[160px] h-auto"
                />
              </a>
            </div>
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
      <div className="pt-12 sm:pt-16">
        <Services />
      </div>
      <div>
        <Comment />
      </div>
      <div>
        <Communication />
      </div>
      <div>
        <DownloadApp />
      </div>
      <div>
        <Stores />
        <div className="mb-12 px-4 sm:px-6 lg:px-8">
          <div className="text-2xl sm:text-3xl lg:text-4xl text-center font-bold">
            Bạn muốn mở một{" "}
            <span className="text-main">cửa hàng nhượng quyền?</span>
          </div>
          <div className="max-w-3xl mx-auto text-center text-base sm:text-lg lg:text-xl text-gray-600 mt-4 mb-8 leading-relaxed">
            Hệ thống cửa hàng nhượng quyền giặt ủi, giặt hấp, giặt giày, vệ sinh
            cao cấp với 10 chi nhánh tại Hồ Chí Minh. Tiết kiệm 90% thời gian
            vận hành. Hoàn vốn trong 15-18 tháng. Được cố vấn bởi chuyên gia
            nhượng quyền Nguyễn Phi Vân
          </div>
          <div className="flex justify-center items-center">
            <Link
              href="/nhuong-quyen"
              className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3.5 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
            >
              TÌM HIỂU THÊM
            </Link>
          </div>
        </div>
      </div>
      <div className="bg-[url('/home/bg-2.svg')] bg-repeat-round py-12 lg:py-16 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-center items-center gap-8 lg:gap-12">
          <div className="w-full max-w-lg lg:w-[55%]">
            <Image
              src="/home/quality-banner.png"
              width={733}
              height={725}
              alt="Chất lượng HERAMO"
              className="w-full h-auto"
            />
          </div>
          <div className="flex flex-col gap-5 w-full lg:w-[45%] text-center lg:text-left items-center lg:items-start">
            <h2 className="text-3xl sm:text-4xl font-bold">Chất lượng</h2>
            <div className="text-lg sm:text-xl lg:text-2xl space-y-2">
              <div className="font-medium">
                Được tin dùng bởi hơn{" "}
                <span className="text-main font-bold">136.000+</span> khách
                hàng.
              </div>
              <div className="font-normal text-gray-700">
                Máy móc dung dịch hiện đại, chuyên gia giặt ủi vệ sinh lành nghề
                tận tâm
              </div>
            </div>
            <ButtonOrder className="w-full sm:w-auto">
              <button
                type="button"
                className="bg-black text-white border-2 border-black hover:bg-transparent hover:text-black px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
              >
                ĐẶT DỊCH VỤ NGAY
              </button>
            </ButtonOrder>
          </div>
        </div>
      </div>
      <div className="bg-[url('/home/bg-2.svg')] bg-repeat-round py-12 lg:py-16 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row justify-center items-center gap-8 lg:gap-12">
          <div className="w-full max-w-lg lg:w-[50%]">
            <Image
              src="/home/convenient-banner.png"
              width={733}
              height={725}
              alt="Tiện lợi HERAMO"
              className="w-full h-auto"
            />
          </div>
          <div className="flex flex-col gap-5 w-full lg:w-[50%] text-center lg:text-left">
            <h2 className="text-3xl sm:text-4xl font-bold">Tiện lợi</h2>
            <div className="text-lg sm:text-xl lg:text-2xl space-y-2">
              <div className="font-medium">
                Đặt dịch vụ đa kênh, giao nhận tận nơi
              </div>
              <div className="font-normal text-gray-700">
                Giao nhận từ 09:00 - 21:00 khắp các quận Tp.HCM, hoặc tại hệ
                thống cửa hàng HERAMO
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[url('/home/bg-3.png')] bg-no-repeat bg-cover py-12 lg:py-16 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-8 lg:gap-12">
          <div className="flex flex-col gap-5 w-full lg:w-[40%] text-center lg:text-left items-center lg:items-start">
            <h2 className="text-3xl sm:text-4xl font-bold">An tâm</h2>
            <div className="text-lg sm:text-xl lg:text-2xl text-gray-800">
              Theo dõi đơn hàng mọi lúc mọi nơi. Thảnh thơi tận hưởng cuộc sống
            </div>
            <a
              href="#tai-ung-dung"
              className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[240px] transition-colors"
            >
              TẢI ỨNG DỤNG
            </a>
          </div>
          <div className="w-full max-w-lg lg:w-[50%] flex justify-end">
            <Image
              src="/home/hassle-free-banner.png"
              width={677}
              height={776}
              alt="An tâm HERAMO"
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
