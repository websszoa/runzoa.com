"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

// 광고 안내(/advertise) "함께한 대회" 슬라이드 (shadcn Carousel = Embla) · advertise-cases.tsx에서 써요
// - 5초마다 한 칸씩 넘어가고, 끝없이 이어져요. (loop)
// - 마우스·손가락으로 끌어서 넘길 수 있어요. 끌었다 놓을 때는 링크가 열리지 않아요. (Embla 기본 동작)
// - 마우스를 올리면 자동 이동이 멈춰요. "동작 줄이기" 설정이면 자동으로 넘어가지 않아요.
// - 화면 너비별 장수: ~639px 1장 · 640px 2장 · 768px 3장 · 1024px 4장 · 1280px 5장 · 1536px 6장
// - 양쪽 여백: 슬라이드 영역은 화면 끝까지 넓히고(넘어갈 때 여백에서 잘려 보이지 않게),
//   카드 사이 간격(g)과 같은 여백이 양쪽에 남도록 카드 너비를 (100% - g) / 장수로 맞춰요.
//   g: 모바일 1rem · 640px~ 1.5rem · 1024px~ 2rem (CarouselItem의 왼쪽 padding이 간격이에요)

export type AdvertiseEvent = {
  image: string;
  name: string;
  raceDate: string;
  region: string;
  href: string;
};

// 무한 반복(loop)은 "한 화면 장수 + 여유"보다 카드가 많아야 켜져요. (큰 화면은 6장이 보여요)
// 그래서 최소 MIN_SLIDES장이 되도록 목록을 이어 붙여요. 복사본은 화면 읽기·Tab 이동에서 빠져요.
const MIN_SLIDES = 14;

export function EventSlider({ events }: { events: AdvertiseEvent[] }) {
  const copies = Math.max(1, Math.ceil(MIN_SLIDES / Math.max(events.length, 1)));
  const slides = Array.from({ length: copies }, (_, copy) =>
    events.map((event) => ({ ...event, copy })),
  ).flat();
  const [api, setApi] = useState<CarouselApi>();
  const [plugins] = useState(() => [
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);

  useEffect(() => {
    if (!api) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      api.plugins().autoplay?.stop();
    }
  }, [api]);

  const buttonClass =
    "absolute top-[calc(50%-1.5rem)] z-10 flex size-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand";

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "start", loop: true }}
      plugins={plugins}
      aria-label="함께한 대회"
      className="w-full"
    >
      <CarouselContent
        className="cursor-grab active:cursor-grabbing"
        style={{ marginLeft: 0 }} // shadcn 기본 -ml-4를 없애서 첫 카드 앞에 간격만큼 여백이 생겨요
      >
        {slides.map(({ image, name, raceDate, region, href, copy }) => (
          <CarouselItem
            key={`${copy}-${image}`}
            aria-hidden={copy > 0 || undefined}
            className="max-sm:basis-[calc(100%-1rem)] sm:basis-[calc((100%-1.5rem)/2)] sm:pl-6 md:basis-[calc((100%-1.5rem)/3)] lg:basis-[calc((100%-2rem)/4)] lg:pl-8 xl:basis-[calc((100%-2rem)/5)] 2xl:basis-[calc((100%-2rem)/6)]">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              tabIndex={copy > 0 ? -1 : undefined}
              aria-label={`${name} 이벤트 인스타그램 보기 (새 창)`}
              className="group block select-none"
            >
              <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-background ring-1 ring-border">
                <Image
                  src={`/marathon/event/${image}.webp`}
                  alt={`${name} 참가권 증정 이벤트`}
                  fill
                  unoptimized
                  draggable={false}
                  sizes="(min-width: 640px) 360px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 nanum-regular text-xs text-muted-foreground">
                {region} · {raceDate}
              </p>
              <h3 className="mt-1 truncate nanum-bold text-[15px] leading-6 group-hover:text-brand sm:text-base">
                {name}
              </h3>
            </a>
          </CarouselItem>
        ))}
      </CarouselContent>

      <button
        type="button"
        onClick={() => api?.scrollPrev()}
        aria-label="이전 대회"
        className={`${buttonClass} left-2 sm:left-4 lg:left-6`}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => api?.scrollNext()}
        aria-label="다음 대회"
        className={`${buttonClass} right-2 sm:right-4 lg:right-6`}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </Carousel>
  );
}
