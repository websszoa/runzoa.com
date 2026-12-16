"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";

import type { SampleDate } from "@/lib/email/newsletter-issue";
import { cn } from "@/lib/utils";

// 뉴스레터 샘플 (/newsletter 왼쪽)
// 날짜를 고르면 그날 보냈을 메일을 그대로 보여줘요. (HTML은 app/newsletter/sample/route.ts)

export function NewsletterSample({ dates }: { dates: SampleDate[] }) {
  const [selected, setSelected] = useState(
    () => dates.find((d) => d.isThisWeek)?.date ?? dates.at(-1)?.date ?? "",
  );
  const [loading, setLoading] = useState(true);
  const [height, setHeight] = useState(1200);
  const frame = useRef<HTMLIFrameElement>(null);

  const select = (date: string) => {
    if (date === selected) return;
    setLoading(true);
    setSelected(date);
  };

  // 메일 길이에 맞춰 iframe 높이를 바꿔요. (같은 사이트 주소라 안쪽을 읽을 수 있어요)
  const resize = () => {
    const doc = frame.current?.contentDocument;
    if (doc) setHeight(doc.documentElement.scrollHeight);
    setLoading(false);
  };

  // 화면이 준비되기 전에 메일을 다 불러왔으면 onLoad를 놓쳐서 여기서 한 번 더 확인해요.
  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === "complete" && frame.current.contentDocument.body?.childElementCount) {
      resize();
    }
  }, []);

  return (
    <section aria-labelledby="newsletter-sample-title" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="newsletter-sample-title" className="paperlogy-semibold text-2xl">
          이런 메일을 받아요
        </h2>
        <p className="nanum-regular text-xs text-muted-foreground">
          날짜를 고르면 그날 보내는 메일을 미리 볼 수 있어요.
        </p>
      </div>

      {/* 날짜 (월요일마다 보내요) */}
      <div
        role="tablist"
        aria-label="뉴스레터 날짜"
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {dates.map(({ date, label, isThisWeek }) => {
          const active = date === selected;
          return (
            <button
              key={date}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => select(date)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3.5 py-2 nanum-bold text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-brand bg-brand text-brand-foreground"
                  : "bg-background text-muted-foreground hover:border-brand/40 hover:text-foreground",
              )}
            >
              {label}
              {isThisWeek && (
                <span className={cn("ml-1", active ? "text-brand-foreground/80" : "text-brand")}>
                  이번 주
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="relative mt-4 overflow-hidden rounded-2xl border bg-[#f8f8f9]">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-start justify-center bg-[#f8f8f9]/70 pt-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">메일을 불러오는 중</span>
          </div>
        )}
        <iframe
          ref={frame}
          key={selected}
          title={`${dates.find((d) => d.date === selected)?.label ?? ""} 뉴스레터 샘플`}
          src={`/newsletter/sample?date=${selected}`}
          onLoad={resize}
          style={{ height }}
          className="block w-full"
        />
      </div>
    </section>
  );
}
