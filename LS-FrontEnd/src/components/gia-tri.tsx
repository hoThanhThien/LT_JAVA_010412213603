import Image from "next/image";

export default function GiaTri() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="text-3xl sm:text-4xl font-bold text-center mb-12 sm:mb-16">
        3 Giá Trị Vượt Trội của <span className="text-main">HERAMO</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <Image
            src="/ve-chung-toi/heramo-tien-loi-1.png"
            alt="Giá trị 1"
            width="120"
            height="120"
          />
          <div>
            <div className="text-3xl sm:text-4xl font-bold mb-4 mt-5">
              Tiện lợi
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Đặt tất cả dịch vụ giặt ủi vệ sinh chỉ với 1 chạm
                </span>
              </div>
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Giao nhận tận cửa nhà
                </span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Image
            src="/ve-chung-toi/giat_ui_1.png"
            alt="Chất lượng"
            width={120}
            height={120}
          />
          <div>
            <div className="text-3xl sm:text-4xl font-bold mb-4 mt-5">
              Chất lượng
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Hệ thống đối tác hàng đầu được tuyển chọn nghiêm ngặt
                </span>
              </div>
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Công nghệ 5 bước kiểm soát chất lượng nghiêm ngặt
                </span>
              </div>
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Quy trình bài bản, máy móc hiện đại, dung dịch chuyên dụng
                </span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Image
            src="/ve-chung-toi/heramo-an-tam.png"
            alt="An tâm"
            width={120}
            height={120}
          />
          <div>
            <div className="text-3xl sm:text-4xl font-bold mb-4 mt-5">
              An tâm
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Theo dõi đơn hàng mọi lúc mọi nơi
                </span>
              </div>
              <div className="flex items-start gap-4">
                <Image
                  src="/ve-chung-toi/checked.svg"
                  alt="Checked"
                  width={28}
                  height={28}
                  className="shrink-0 mt-0.5"
                />
                <span className="text-base sm:text-lg lg:text-xl">
                  Thảnh thơi tận hưởng cuộc sống
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
