import Image from "next/image";
import Link from "next/link";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative w-full">
      <div className="py-5 px-4">
        <Link href="/" className="block w-fit mx-auto">
          <Image
            src="/heramo-logo.png"
            alt="Logo"
            width={233}
            height={50}
            className="mx-auto h-10 w-auto"
          />
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-4 md:gap-8">{children}</div>
      <div className="mt-8">
        <Link href="/tuyen-dung">
          <div className="text-amber-700 hover:text-amber-800 font-semibold text-center py-5 cursor-pointer">
            {"<<"} Quay lại trang công việc
          </div>
        </Link>
        <div className="bg-main flex flex-col justify-center items-center gap-5 py-12 px-4">
          <div className="text-center max-w-md text-base sm:text-lg font-medium">
            Bạn còn chờ đợi gì nữa? Nhấn nút ứng tuyển để nộp hồ sơ hoặc liên hệ
            HERAMO để biết thêm chi tiết nhé.
          </div>
          <a
            href="mailto:hr@heramo.com?subject=Ung%20tuyen%20vi%20tri%20Business%20Analyst"
            className="inline-flex items-center justify-center bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
          >
            ỨNG TUYỂN NGAY
          </a>
        </div>
      </div>
    </div>
  );
}
