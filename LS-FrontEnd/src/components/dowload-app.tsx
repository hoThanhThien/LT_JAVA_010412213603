import Image from "next/image";

export default function DownloadApp() {
  return (
    <section
      id="tai-ung-dung"
      className="bg-[url('/home/phone-tien-trinh.jpg')] bg-center bg-no-repeat bg-cover py-12 lg:py-16 px-4 sm:px-8 lg:px-16 my-8"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="flex justify-center">
          <Image
            src="/home/homescreen.png"
            alt="Ứng dụng HERAMO"
            width={565}
            height={976}
            className="w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[480px] h-auto"
          />
        </div>
        <div className="flex flex-col justify-center items-center lg:items-start text-center lg:text-left gap-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-black">
            Tải App Ngay - Ưu Đãi Về Tay!
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-zinc-800 leading-relaxed max-w-xl">
            Đặt tất cả dịch vụ giặt ủi, vệ sinh nhanh chóng. Theo dõi đơn hàng,
            hình ảnh món đồ mọi lúc mọi nơi. Ưu đãi lên đến 100K dành tặng khách
            mới và khách hàng thân thiết
          </p>
          <div className="flex flex-wrap justify-center lg:justify-start gap-4">
            <a
              href="https://apps.apple.com/vn/app/heramo/id1503513965"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tải HERAMO trên App Store"
            >
              <Image
                src="/app-store.svg"
                alt="AppStore"
                width={180}
                height={54}
                className="w-[155px] sm:w-[180px] h-auto hover:opacity-90 transition-opacity"
              />
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=com.heramo.customer"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tải HERAMO trên Google Play"
            >
              <Image
                src="/google-play.svg"
                alt="GooglePlay"
                width={180}
                height={54}
                className="w-[155px] sm:w-[180px] h-auto hover:opacity-90 transition-opacity"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
