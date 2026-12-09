"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/swiper-bundle.css";
import { Navigation, Pagination } from "swiper/modules";
import ButtonMessage from "@/components/ui/buttonMessage";

export interface ServiceStepItem {
  id: number;
  title: string;
  description: string[];
  image: string;
}

export interface ServicePriceItem {
  id: number;
  title: string;
  description: string;
  price: string;
  image: string;
}

export function ServiceHeroBanner({
  src = "/dich-vu/giat-say/bg.png",
  alt = "HERAMO Dịch vụ",
}: {
  src?: string;
  alt?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1440}
      height={400}
      className="w-full h-[220px] sm:h-[320px] lg:h-[400px] object-cover"
    />
  );
}

export function ServiceIntroSection({
  image = "/dich-vu/banner.jpg",
  title,
  paragraphs,
  category,
}: {
  image?: string;
  title: string;
  paragraphs: string[];
  category: string;
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 justify-center items-center py-10 sm:py-14">
      <div className="w-full max-w-[360px] lg:w-[40%] shrink-0">
        <Image
          src={image}
          alt={title}
          width={400}
          height={400}
          className="w-full h-auto rounded-3xl object-cover shadow-sm"
        />
      </div>
      <div className="w-full lg:w-[60%]">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
          {title}
        </h1>
        <div className="flex flex-col gap-3.5 text-sm sm:text-base font-medium text-gray-700 my-5 leading-relaxed">
          {paragraphs.map((text) => (
            <p key={text.slice(0, 32)}>{text}</p>
          ))}
        </div>
        <ButtonMessage
          category={category}
          className="bg-black text-white hover:bg-transparent hover:text-black border-2 border-black px-8 py-3 rounded-4xl font-bold cursor-pointer w-full sm:w-auto sm:min-w-[260px] transition-colors"
        />
      </div>
    </div>
  );
}

export function ServiceProcessSection({
  title,
  steps,
}: {
  title: string;
  steps: ServiceStepItem[];
}) {
  return (
    <div className="py-10 sm:py-14">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl text-center font-bold">
        {title}
      </h2>
      <div className="mt-8 sm:mt-10">
        <Swiper
          grabCursor={true}
          navigation={true}
          pagination={{ clickable: true }}
          spaceBetween={20}
          modules={[Navigation, Pagination]}
          breakpoints={{
            0: { slidesPerView: 1.1 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="!pb-12"
        >
          {steps.map((item) => (
            <SwiperSlide key={item.id} className="!h-auto">
              <div className="h-full rounded-4xl border border-gray-200 bg-white p-5 flex flex-col shadow-xs">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={260}
                  height={187}
                  className="mx-auto mb-5 w-full h-[180px] object-cover rounded-3xl"
                />
                <div className="flex items-start gap-2.5 min-h-[64px] mb-3">
                  <span className="text-lg font-bold bg-main text-black rounded-full shrink-0 w-9 h-9 flex items-center justify-center">
                    {item.id}
                  </span>
                  <div className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                    {item.title}
                  </div>
                </div>
                <div className="space-y-2">
                  {item.description.map((desc) => (
                    <div key={desc} className="flex items-start gap-2.5">
                      <Image
                        src="/ve-chung-toi/checked.svg"
                        alt="Checked"
                        width={18}
                        height={18}
                        className="shrink-0 mt-0.5"
                      />
                      <span className="text-sm text-gray-600 leading-snug">
                        {desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}

export function ServicePriceSection({
  title,
  items,
  category,
}: {
  title: string;
  items: ServicePriceItem[];
  category: string;
}) {
  return (
    <div className="py-10 sm:py-14">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl text-center font-bold mb-10">
        {title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[32px] border border-gray-100 bg-white hover:border-main/60 hover:shadow-md p-6 flex flex-col justify-between items-center text-center transition-all shadow-xs"
          >
            <div className="w-full max-w-[300px]">
              <Image
                src={item.image}
                alt={item.title}
                width={220}
                height={200}
                className="mx-auto w-auto h-[180px] object-contain"
              />
              <div className="mt-5 text-lg sm:text-xl font-bold text-gray-900">
                {item.title}
              </div>
              <div className="mt-2 text-sm text-gray-600 leading-relaxed">
                {item.description}
              </div>
              <div className="mt-3 text-lg font-bold text-amber-600">
                {item.price}
              </div>
            </div>
            <ButtonMessage
              category={category}
              service={item.title}
              className="mt-5 bg-main hover:bg-hover text-black px-8 py-3 rounded-[28px] font-bold cursor-pointer transition-colors w-full sm:w-auto"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
