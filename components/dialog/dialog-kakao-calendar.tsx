"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CalendarDays, Check, Heart, LoaderCircle, Sparkles, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { ElapsedTime } from "@/components/calendar/elapsed-time";
import type { KakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import {
  DIALOG_BUTTON,
  DIALOG_YELLOW_BUTTON,
  DialogLayout,
} from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { startLogin } from "@/lib/auth/start-login";

// 톡캘린더 연결 창 (메인 배너 · 대회 상세에서 열려요)
// 비회원: 카카오 로그인 → 톡캘린더 동의 · 이미 로그인한 회원: 톡캘린더 동의만
// ⚠️ 카카오로 로그인했어도 톡캘린더 동의는 따로 받아야 해서, 체크하라는 안내를 크게 보여줘요.

export function KakaoCalendarDialog({ calendar }: { calendar: KakaoCalendar }) {
  const { state, refresh, reset, dialogOpen, setDialogOpen, notice, justConnected } = calendar;
  const [movingSince, setMovingSince] = useState<number | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);

  // 카카오 화면에서 "뒤로 가기"로 돌아오면 다시 누를 수 있게 해요.
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setMovingSince(null);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const connect = async () => {
    setMovingSince(performance.now());
    const startUrl = new URL(
      "/auth/kakao-calendar/start",
      window.location.origin,
    );
    startUrl.searchParams.set(
      "next",
      `${window.location.pathname}${window.location.search}`, // 연결한 뒤 보던 페이지로
    );
    try {
      if (state.status === "guest") {
        await startLogin("kakao", {
          next: `${startUrl.pathname}${startUrl.search}`,
          forceLogin: false,
        });
      } else {
        // 페이지가 아니라 서버 주소(Route Handler)라서 직접 이동해요.
        window.location.assign(startUrl);
      }
    } catch (error) {
      console.error("카카오 로그인 시작 실패:", error);
      toast.error("카카오 로그인을 시작하지 못했어요. 다시 시도해 주세요.");
      setMovingSince(null);
    }
  };

  const disconnect = async () => {
    setDisconnecting(true);
    try {
      const response = await fetch("/kakao-calendar", { method: "DELETE" });
      if (!response.ok && response.status !== 401)
        throw new Error(String(response.status));
      reset(response.status === 401 ? "guest" : "disconnected");
      setDialogOpen(false);
      toast.success("톡캘린더 연결을 해제했어요.");
    } catch {
      toast.error("연결을 해제하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setDisconnecting(false);
    }
  };

  const isGuest = state.status === "guest";
  const isConnected = state.status === "connected";
  const moving = movingSince !== null;

  // 방금 연결하고 돌아왔으면 구독 완료처럼 완료 창을 보여줘요. (상태 확인 중에도)
  if (justConnected && (isConnected || state.status === "checking")) {
    return (
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogLayout
          title="톡캘린더 연결이 완료됐어요! 🎉"
          description="이제 대회 상세 페이지에서 노란 버튼을 누르면 접수일과 대회일이 내 톡캘린더에 담겨요."
        >
          <KakaoCalendarSuccess onClose={() => setDialogOpen(false)} />
        </DialogLayout>
      </Dialog>
    );
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogLayout
        title={
          isConnected ? "톡캘린더가 연결돼 있어요" : "카카오톡 캘린더 연결하기"
        }
        description={
          isConnected
            ? "대회 상세 페이지에서 노란 버튼을 누르면 내 톡캘린더에 추가돼요."
            : isGuest
              ? "카카오로 로그인하고 톡캘린더에 동의하면 끝나요."
              : "이미 로그인했어도 톡캘린더 동의는 한 번 더 필요해요."
        }
      >
        {notice && !isConnected && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 break-keep nanum-bold text-sm leading-6 text-destructive"
          >
            <TriangleAlert
              className="mt-1 size-4 shrink-0"
              aria-hidden="true"
            />
            {notice}
          </p>
        )}

        {state.status === "checking" ? (
          <p
            role="status"
            className="flex items-center justify-center gap-2 py-6 nanum-regular text-sm text-muted-foreground"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            연결 상태를 확인하고 있어요 <ElapsedTime since={state.since} />
          </p>
        ) : state.status === "error" ? (
          <div className="space-y-3 text-center nanum-regular text-sm">
            <p className="text-muted-foreground">
              연결 상태를 확인하지 못했어요.
            </p>
            <Button
              type="button"
              className={DIALOG_YELLOW_BUTTON}
              onClick={refresh}
            >
              다시 확인하기
            </Button>
          </div>
        ) : isConnected ? (
          <div className="space-y-1.5">
            <Button
              className={DIALOG_YELLOW_BUTTON}
              nativeButton={false}
              render={
                <a
                  href="https://calendar.kakao.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              톡캘린더 열기
            </Button>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                variant="outline"
                className={DIALOG_BUTTON}
                disabled={moving || disconnecting}
                onClick={connect}
              >
                {moving ? "카카오로 이동 중" : "다시 연결하기"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={`${DIALOG_BUTTON} text-muted-foreground`}
                disabled={moving || disconnecting}
                onClick={disconnect}
              >
                {disconnecting ? "해제 중" : "연결 해제"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* 가장 많이 놓치는 부분이라 크게 강조해요 */}
            <div className="rounded-lg p-4 text-center">
              <p className="nanum-regular text-xs text-muted-foreground">
                카카오 동의 화면이 나오면
              </p>
              <p className="mt-1 break-keep paperlogy-semibold text-xl leading-snug">
                <mark className="bg-[#FEE500] px-1 text-[#191919]">
                  톡캘린더
                </mark>
                를 꼭 체크해 주세요!
              </p>
              <div
                className="mt-3 flex items-center gap-3 rounded-lg border bg-background px-4 py-3 text-left"
                aria-hidden="true"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FEE500] text-[#191919]">
                  <Check className="size-4" strokeWidth={3} />
                </span>
                <span className="nanum-bold text-sm">톡캘린더</span>
                <span className="ml-auto nanum-regular text-xs text-muted-foreground">
                  체크 예시
                </span>
              </div>
              <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
                체크하지 않으면 카카오로 로그인해도
                <br />
                일정을 추가할 수 없어요.
              </p>
            </div>

            <Button
              type="button"
              className={DIALOG_YELLOW_BUTTON}
              disabled={moving}
              onClick={connect}
            >
              {moving ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  카카오 화면을 여는 중 <ElapsedTime since={movingSince} />
                </>
              ) : (
                <>
                  <CalendarDays className="size-4" aria-hidden="true" />
                  {isGuest
                    ? "카카오로 로그인하고 연결하기"
                    : "톡캘린더 동의하러 가기"}
                </>
              )}
            </Button>
          </>
        )}
      </DialogLayout>
    </Dialog>
  );
}

/** 연결 완료 그림 (뉴스레터 구독 완료와 같은 애니메이션 · app/globals.css의 contact-success-*) */
function KakaoCalendarSuccess({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-5">
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-36 w-52 items-center justify-center overflow-hidden"
      >
        <span className="contact-success-cloud absolute bottom-5 left-5 h-7 w-16 rounded-full bg-amber-100" />
        <span className="contact-success-cloud contact-success-cloud--right absolute right-3 bottom-8 h-6 w-14 rounded-full bg-yellow-100" />
        <div className="contact-success-mail relative z-10 flex size-20 items-center justify-center rounded-[1.6rem] border border-yellow-200 bg-linear-to-br from-white to-yellow-50 shadow-[0_12px_30px_rgba(234,179,8,0.18)]">
          <CalendarCheck className="size-10 text-[#191919]" />
        </div>
        <Sparkles className="contact-success-spark absolute top-6 left-8 size-5 text-amber-400" />
        <Heart className="contact-success-spark contact-success-spark--two absolute top-4 right-8 size-4 fill-rose-300 text-rose-300" />
      </div>
      <Button type="button" onClick={onClose} className={DIALOG_YELLOW_BUTTON}>
        확인
      </Button>
    </div>
  );
}
