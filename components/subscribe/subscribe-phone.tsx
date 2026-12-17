"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";

import { cn } from "@/lib/utils";

// 소식 받기 페이지 왼쪽: 실제 사용 화면을 휴대폰 모양 틀에 넣어 보여줘요.
// (네이버 캘린더 · 카카오 캘린더 · 토스 미니앱이 같이 써요)
// 화면이 여러 장이면 4초마다 넘어가고, 아래 버튼으로 골라 볼 수 있어요. (버튼을 누르면 자동 넘김은 멈춰요)
// 이미지는 아이폰 캡처(9:19.5 비율)를 가로 600px WebP로 줄여 넣으면 꽉 차요. 없으면 "준비 중" 자리를 보여줘요.

export type PhoneScreen = {
  src: string; // public 폴더 기준 주소
  label: string; // 아래 버튼 이름 (예: 달력)
  alt: string; // 화면 설명 (화면 낭독기용)
};

const INTERVAL = 4000;

export function SubscribePhone({
  screens,
  className,
}: {
  screens: readonly PhoneScreen[];
  className?: string;
}) {
  const [current, setCurrent] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || screens.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setCurrent((index) => (index + 1) % screens.length),
      INTERVAL,
    );
    return () => window.clearInterval(timer);
  }, [auto, screens.length]);

  return (
    <div className={cn("mx-auto w-full max-w-[300px]", className)}>
      <div className="relative rounded-[2.75rem] bg-neutral-900 p-2.5 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/10">
        {/* 옆 버튼 */}
        <span className="absolute top-28 -left-0.5 h-12 w-1 rounded-l bg-neutral-700" aria-hidden="true" />
        <span className="absolute top-44 -left-0.5 h-12 w-1 rounded-l bg-neutral-700" aria-hidden="true" />
        <span className="absolute top-36 -right-0.5 h-16 w-1 rounded-r bg-neutral-700" aria-hidden="true" />

        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2.25rem] bg-background">
          {/* 카메라 자리 */}
          <span
            className="absolute top-2.5 left-1/2 z-10 h-6 w-20 -translate-x-1/2 rounded-full bg-neutral-900"
            aria-hidden="true"
          />
          {screens.length > 0 ? (
            screens.map((screen, index) => (
              <Image
                key={screen.src}
                src={screen.src}
                alt={screen.alt}
                fill
                sizes="280px"
                aria-hidden={index !== current}
                className={cn(
                  "object-cover object-top transition-opacity duration-500 motion-reduce:transition-none",
                  index === current ? "opacity-100" : "opacity-0",
                )}
              />
            ))
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-muted/50 px-8 text-center text-muted-foreground">
              <Smartphone className="size-8" strokeWidth={1.5} aria-hidden="true" />
              <p className="break-keep nanum-regular text-sm leading-6">
                사용 화면을
                <br />
                준비하고 있어요
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 화면 고르기 */}
      {screens.length > 1 && (
        <div className="mt-5 flex justify-center gap-1.5" role="group" aria-label="사용 화면 고르기">
          {screens.map((screen, index) => (
            <button
              key={screen.src}
              type="button"
              aria-pressed={index === current}
              onClick={() => {
                setCurrent(index);
                setAuto(false);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 nanum-regular text-xs text-muted-foreground transition-colors hover:text-foreground",
                index === current && "bg-foreground nanum-bold text-background hover:text-background",
              )}
            >
              {screen.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
