"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowRight, CalendarPlus, ChevronRight, LoaderCircle } from "lucide-react";
import { ElapsedTime } from "@/components/calendar/elapsed-time";
import { KakaoCalendarDialog } from "@/components/dialog/dialog-kakao-calendar";
import { useKakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import { Button, buttonVariants } from "@/components/ui/button";

// 메인 톡캘린더 배너의 버튼 (누르면 연결 창이 열려요)
// 연결하고 나면 추가 버튼이 있는 대회 일정 페이지로 가요.

const LIST_HREF = "/marathon";
// shadcn Button 위에 덧입히는 배너 버튼 모양 (뉴스레터 구독 버튼과 같은 크기)
const BUTTON =
  "group h-11 gap-2 rounded-full border-0 bg-[#FDE041] px-6 nanum-bold text-sm text-black font-bold transition-colors duration-300 ease-out hover:bg-[#E6C721] disabled:opacity-100";

export function KakaoCalendarConnect() {
  const calendar = useKakaoCalendar();
  const { state, openDialog } = calendar;
  const arrow = (
    <ArrowRight
      className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
      aria-hidden="true"
    />
  );

  return (
    <>
      {state.status === "checking" ? (
        <Button type="button" disabled className={BUTTON}>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          연결 상태 확인 중 <ElapsedTime since={state.since} />
        </Button>
      ) : state.status === "connected" ? (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <Link href={LIST_HREF} className={cn(buttonVariants(), BUTTON)}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            대회 일정 추가하러 가기
            {arrow}
          </Link>
          {/* 누르면 연결 관리 창이 열려요 (톡캘린더 열기 · 다시 연결 · 해제) */}
          <Button
            type="button"
            variant="link"
            aria-label="톡캘린더가 연결되어 있어요. 연결 관리 열기"
            onClick={() => openDialog()}
            className="h-11 gap-2 px-1 nanum-bold font-bold text-emerald-700 dark:text-emerald-400"
          >
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            연결되어 있어요
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <Button type="button" onClick={() => openDialog()} className={BUTTON}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            {state.status === "guest"
              ? "카카오로 로그인하고 연결하기"
              : "톡캘린더 연결하기"}
            {arrow}
          </Button>
          {/* 비회원은 로그인 전이라 연결했는지 알 수 없어서, 로그인한 회원에게만 보여줘요 */}
          {state.status === "disconnected" && (
            <p className="flex h-11 items-center gap-2 px-1 nanum-bold text-sm text-muted-foreground">
              <span className="size-2 rounded-full bg-gray-400" aria-hidden="true" />
              연결되어 있지 않아요
            </p>
          )}
        </div>
      )}
      <KakaoCalendarDialog calendar={calendar} next={LIST_HREF} />
    </>
  );
}
