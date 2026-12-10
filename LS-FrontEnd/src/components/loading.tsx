import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <Image
        src="/heramo-gif.gif"
        alt="Đang tải HERAMO"
        width={560}
        height={720}
        className="w-full max-w-[420px] sm:max-w-[520px] h-auto mx-auto"
      />
    </div>
  );
}
