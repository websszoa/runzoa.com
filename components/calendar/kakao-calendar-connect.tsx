"use client";

import { ArrowRight, CalendarPlus, LoaderCircle } from "lucide-react";
import { ElapsedTime } from "@/components/calendar/elapsed-time";
import { KakaoCalendarDialog } from "@/components/dialog/dialog-kakao-calendar";
import { useKakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import { Button } from "@/components/ui/button";

// 메인 톡캘린더 배너의 버튼 (누르면 연결 창이 열려요)
// 연결하고 나면 이 페이지로 돌아와서 결과를 알려줘요.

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
        // 연결 상태를 버튼에 바로 보여줘요. 누르면 연결 관리 창이 열려요. (톡캘린더 열기 · 다시 연결 · 해제)
        <Button type="button" onClick={() => openDialog()} className={BUTTON}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          연결되어 있어요
          <span className="h-3.5 w-px bg-black/25" aria-hidden="true" />
          <span className="nanum-regular font-normal">연결 관리</span>
          {arrow}
        </Button>
      ) : (
        <Button type="button" onClick={() => openDialog()} className={BUTTON}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          {state.status === "guest" ? "카카오로 로그인하고 연결하기" : "톡캘린더 연결하기"}
          {arrow}
        </Button>
      )}
      <KakaoCalendarDialog calendar={calendar} />
    </>
  );
}
