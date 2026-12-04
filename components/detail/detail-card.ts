import { cn } from "@/lib/utils";

// 대회 상세 — 대회 기간 · 접수 정보 · 캘린더 추가 카드가 같이 쓰는 모양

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
