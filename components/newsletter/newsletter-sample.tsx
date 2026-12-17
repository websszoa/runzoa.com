"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";

import type { SampleDate } from "@/lib/email/newsletter-issue";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// 뉴스레터 샘플 (/newsletter 왼쪽)
// 제목 오른쪽 셀렉트에서 날짜를 고르면 그날 보냈을 메일을 그대로 보여줘요. (HTML은 app/newsletter/sample/route.ts)

export function NewsletterSample({ dates }: { dates: SampleDate[] }) {
  const [selected, setSelected] = useState(
    () => dates.find((d) => d.isThisWeek)?.date ?? dates.at(-1)?.date ?? "",
  );
  const [loading, setLoading] = useState(true);
  const [height, setHeight] = useState(1200);
  const frame = useRef<HTMLIFrameElement>(null);
  const options = dates.map(({ date, label, isThisWeek }) => ({
    value: date,
    label: isThisWeek ? `${label} · 이번 주` : label,
  }));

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
      {/* 제목 · 날짜 고르기 (월요일마다 보내요) */}
      <div className="flex items-center justify-between gap-3">
        <h2 id="newsletter-sample-title" className="paperlogy-semibold text-xl whitespace-nowrap sm:text-2xl">
          이런 메일을 받아요
        </h2>
        <Select items={options} value={selected} onValueChange={(next) => next && select(next)}>
          <SelectTrigger aria-label="뉴스레터 날짜" className="w-auto min-w-44 nanum-regular">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="max-h-72 nanum-regular">
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
