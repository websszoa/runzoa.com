"use client";

import { cn } from "@/lib/utils";
import { ArrowUpRight, CalendarPlus, Check, LoaderCircle } from "lucide-react";
import { useCalendarAdd } from "@/components/calendar/use-calendar-add";
import { useKakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import {
  CARD_BODY,
  CARD_HEAD,
  PILL_OUTLINE,
} from "@/components/detail/detail-card";
import { CalendarAddDialog } from "@/components/dialog/dialog-calendar-add";
import { KakaoCalendarDialog } from "@/components/dialog/dialog-kakao-calendar";
import type { CalendarItem } from "@/lib/pages";

// 대회 상세 — 캘린더 추가 카드 (제목 줄의 캘린더 바로가기 + 추가 버튼)
// 연결하지 않은 사람이 누르면 연결 창이 열리고, 연결하면 이 카드로 돌아와요.

const BUTTON =
  "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FDE041] px-5 nanum-bold text-sm outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default";

export function DetailCalendar({
  slug,
  name,
  items,
  children,
}: {
  slug: string;
  name: string;
  items: CalendarItem[]; // 비어 있으면 추가 버튼이 없어요 (지난 대회 · 취소된 대회)
  children: React.ReactNode; // 추가할 일정 안내
}) {
  const calendar = useKakaoCalendar();
  const adder = useCalendarAdd(calendar);
  const { status } = calendar.state;
  const checking = status === "checking";

  const shortcut = (
    <>
      캘린더 바로가기
      <ArrowUpRight className="size-3" aria-hidden="true" />
    </>
  );

  return (
    <>
      <div className={CARD_HEAD}>
        <CalendarPlus
          className="size-5 shrink-0 text-brand"
          aria-hidden="true"
        />
        <h2 id="detail-calendar-title" className="paperlogy-semibold text-lg">
          캘린더 추가
        </h2>
        {/* 연결한 회원은 톡캘린더로, 아니면 연결 창을 열어요 */}
        {status === "connected" ? (
          <a
            href="https://calendar.kakao.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={PILL_OUTLINE}
          >
            {shortcut}
          </a>
        ) : (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => calendar.openDialog()}
            className={cn(PILL_OUTLINE, "cursor-pointer")}
          >
            {shortcut}
          </button>
        )}
      </div>

      <div className={CARD_BODY}>
        {children}

        {items.length > 0 && (
          // pt-6: 카드에 남는 자리가 없어도 위 네모 칸과 붙지 않게
          <div className="mt-auto pt-6">
            <div className="space-y-2">
              {items.map(({ kind, label }) => {
                const added = adder.isAdded(slug, kind);
                const loading = checking || adder.isAdding(slug, kind);
                const Icon = added
                  ? Check
                  : loading
                    ? LoaderCircle
                    : CalendarPlus;

                return (
                  <button
                    key={kind}
                    type="button"
                    disabled={added || checking || adder.isBusy}
                    onClick={() => adder.add({ slug, name, kind })}
                    className={cn(
                      BUTTON,
                      added
                        ? "bg-[#FDE041]/20 text-foreground"
                        : "bg-[#FDE041] text-black hover:bg-[#E6C721]",
                    )}
                  >
                    <Icon
                      className={cn("size-4", loading && "animate-spin")}
                      aria-hidden="true"
                    />
                    {label} {added ? "추가됨" : "추가하기"}
                  </button>
                );
              })}
            </div>

            {/* 연결한 회원에게만: 누르면 연결 관리 창이 열려요 */}
            {status === "connected" && (
              <div className="mt-3 flex justify-center text-xs text-muted-foreground">
                <button
                  type="button"
                  onClick={() => calendar.openDialog()}
                  className="inline-flex cursor-pointer items-center gap-1.5 underline-offset-4 hover:underline"
                >
                  <span
                    className="size-1.5 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  톡캘린더 연결됨 · 연결 관리
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <KakaoCalendarDialog calendar={calendar} />
      <CalendarAddDialog adder={adder} />
    </>
  );
}
