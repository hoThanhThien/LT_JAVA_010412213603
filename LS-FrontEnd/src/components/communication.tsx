"use client";

import Link from "next/link";
import YouTubeVideos from "./youtube-videos";
import Image from "next/image";
import News from "./news";
import ButtonMessage from "./ui/buttonMessage";

export default function Communication() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-3xl sm:text-4xl text-center font-bold">
        Truyền thông nói gì về chúng tôi
      </div>
      <YouTubeVideos />
      <div className="relative mt-8 flex justify-center">
        <Link
          target="_blank"
          rel="noopener noreferrer"
          href="https://cafebiz.vn/heramo-ung-dung-giat-ui-ve-sinh-40-dat-top-3-startup-wheel-2021-20211115122448562.chn"
          className="relative block w-full max-w-md rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md group"
        >
          <Image
            src="/home/top3-startup.png"
            alt="HERAMO Top 3 Startup Wheel 2021"
            width={480}
            height={320}
            className="w-full h-auto max-h-[260px] rounded-xl object-contain mx-auto transition-transform group-hover:scale-[1.02]"
          />
          <Image
            src="/home/top3-startup-text.png"
            alt="Top 3 Startup Wheel 2021"
            width={311}
            height={23}
            className="mx-auto mt-3 max-w-[85%] h-auto"
          />
        </Link>
      </div>
      <div className="mt-10">
        <News />
      </div>
      <div className="flex justify-center items-center mt-10">
        <ButtonMessage className="bg-black hover:bg-zinc-800 text-white px-9 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors" />
      </div>
    </div>
  );
}
