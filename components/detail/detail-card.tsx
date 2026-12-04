import { Asterisk } from "lucide-react";

import { cn } from "@/lib/utils";

// 대회 상세 — 대회 기간 · 접수 정보 · 캘린더 추가 카드가 같이 쓰는 모양
// (브라우저에서도 쓰는 파일이라 lib/marathons를 import하면 안 돼요)

export const CARD = "flex flex-col overflow-hidden rounded-2xl border bg-card";
export const CARD_HEAD = "flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6";
export const CARD_BODY = "flex flex-1 flex-col p-5 nanum-regular md:p-6";

// 제목 오른쪽의 작은 버튼 · 배지
export const PILL =
  "ml-auto inline-flex h-6 items-center gap-1 rounded-full px-2.5 nanum-bold text-xs";
export const PILL_OUTLINE = cn(
  PILL,
  "border border-brand text-brand transition-colors hover:bg-brand hover:text-brand-foreground",
);

// 위쪽 날짜 줄 · 아래 네모 칸과 그 안의 한 줄
// 카드가 좁아지는 화면에서는 날짜가 한 줄에 들어가게 글씨를 조금 줄여요.
const NARROW = "max-[359px]:text-[13px] lg:max-xl:text-[13px]";
export const LINES = cn("space-y-1 text-sm text-muted-foreground lg:max-xl:tracking-tight", NARROW);
export const BOX = "mt-6 divide-y overflow-hidden rounded-xl border bg-muted/20 text-sm";
export const ROW = cn("px-3 py-2.5 leading-5 break-keep wrap-anywhere text-muted-foreground", NARROW);

export function Line({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <Asterisk className={cn("size-4.5 shrink-0", color)} aria-hidden="true" />
      <span className="break-keep">{children}</span>
    </p>
  );
}

/** "대회일 : 2027년 3월 6일(토) 09:00" · "10KM : 50,000원" */
export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={ROW}>
      <dt className="inline">{label} : </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex min-h-24 flex-1 items-center justify-center rounded-xl border bg-muted/20 px-4 text-center text-sm text-muted-foreground first:mt-0">
      {children}
    </div>
  );
}
