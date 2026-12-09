"use client";

import { useHydrated } from "@/hooks/use-hydrated";

export default function YouTubeVideos() {
  const mounted = useHydrated();

  if (!mounted) {
    return null; // hoặc return một loading placeholder
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 mt-10 sm:mt-14 max-w-5xl mx-auto">
      <iframe
        src="https://www.youtube.com/embed/hz7ZNd_wEAY?rel=0"
        title="HERAMO Video 1"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full aspect-video rounded-2xl border-0 shadow-md"
      />
      <iframe
        src="https://www.youtube.com/embed/-jLGktu6Mlc?rel=0"
        title="HERAMO Video 2"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full aspect-video rounded-2xl border-0 shadow-md"
      />
    </div>
  );
}
