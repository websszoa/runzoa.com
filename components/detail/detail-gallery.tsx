"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Globe, LoaderCircle } from "lucide-react";
import { cn } from "cn";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { APP_INSTAGRAM_URL, DEFAULT_COVER_URL } from "@/lib/constants";

// 대회 상세 — 포스터(커버) 이미지 (runzoa.com과 같은 디자인)
// 이미지가 없거나 불러오지 못하면 기본 이미지(runzoa.webp)를 보여줘요.
// 이미지가 여러 장이면(<slug>-01, -02 …) 슬라이드 + 아래 점으로 장수 표시, 버튼은 마우스를 올리면 나와요.
// 이미지 아래에 공식 사이트 버튼 (공식 사이트 주소가 있을 때만)

export function DetailGallery({
  name,
  images,
  siteUrl,
}: {
  name: string;
  images: string[];
  siteUrl: string | null;
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border bg-background">
      {/* 인스타그램 링크 */}
      <a
        href={APP_INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-6 right-6 z-10 flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
        aria-label="런조아 인스타그램 보기 (새 창)"
      >
        <Image
          src="/svg/instagram.svg"
          alt=""
          width={20}
          height={20}
          className="invert"
          aria-hidden="true"
        />
      </a>

      <div className="flex min-h-0 flex-1 p-4">
        {images.length > 1 ? (
          <PosterSlider name={name} images={images} />
        ) : (
          <PosterImage src={images[0]} alt={`${name} 대회 포스터`} preload />
        )}
      </div>

      {/* 공식 사이트 버튼 (런조아 소식의 인스타그램 팔로우 버튼과 같은 모양) */}
      {siteUrl && (
        <div className="px-4 pb-4">
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} 공식 사이트 (새 창)`}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <Globe className="size-4" aria-hidden="true" />
            공식 사이트 바로가기
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

// 슬라이드 좌우 버튼: 배경 없이 흰색 화살표만, 마우스를 올리면 보여요
const SLIDE_BUTTON_CLASS =
  "z-20 text-white! opacity-0 drop-shadow-md transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [&_svg]:size-7!";

/** 포스터 여러 장 — shadcn 캐러셀 + 아래 점 표시 */
function PosterSlider({ name, images }: { name: string; images: string[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    queueMicrotask(onSelect);
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className="w-full self-start">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        className="group"
        aria-label={`${name} 대회 이미지 ${images.length}장`}
      >
        <CarouselContent>
          {images.map((src, i) => (
            <CarouselItem key={src}>
              <PosterImage
                src={src}
                alt={`${name} 대회 이미지 ${i + 1} / ${images.length}`}
                preload={i === 0}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious variant="link" className={SLIDE_BUTTON_CLASS} />
        <CarouselNext variant="link" className={SLIDE_BUTTON_CLASS} />

        {/* 점 표시: 이미지 위 하단 */}
        <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`${i + 1}번째 이미지 보기`}
              aria-current={i === current ? "true" : undefined}
              className={cn(
                "h-1.5 rounded-full shadow-sm transition-all",
                i === current
                  ? "w-4 bg-white"
                  : "w-1.5 bg-white/50 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      </Carousel>
    </div>
  );
}

/** 포스터 한 장 — 불러오는 중 표시, 실패하면 기본 이미지 */
function PosterImage({
  src: initialSrc,
  alt,
  preload,
}: {
  src: string;
  alt: string;
  preload?: boolean;
}) {
  const [src, setSrc] = useState(initialSrc);
  const [imgLoading, setImgLoading] = useState(true);

  return (
    <div className="relative min-h-48 w-full self-start overflow-hidden rounded-lg bg-muted">
      <Image
        src={src}
        alt={alt}
        width={960}
        height={1280}
        unoptimized
        preload={preload}
        sizes="(max-width: 1024px) 100vw, 33vw"
        className="relative z-10 h-auto w-full object-cover" // 불러오는 중 표시를 덮어요
        onLoad={() => setImgLoading(false)}
        onError={() => {
          setSrc(DEFAULT_COVER_URL);
          setImgLoading(false);
        }}
      />
      {imgLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
          <p className="nanum-regular text-sm">이미지 불러오는 중입니다.</p>
        </div>
      )}
    </div>
  );
}
