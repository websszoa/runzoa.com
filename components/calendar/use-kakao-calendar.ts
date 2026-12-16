"use client";

import { useCallback, useEffect, useState } from "react";

import { hasLoginCookie } from "@/lib/auth/login-cookie";
import type { CalendarStatus } from "@/lib/kakao/types";

// 톡캘린더 연결 상태 (메인 배너 · 대회 상세 · 연결 창이 같이 써요)
// 서버 HTML은 항상 비회원 화면이고, 로그인 쿠키가 있을 때만 상태를 불러와요.

export type CalendarState =
  | { status: "guest" | "disconnected" | "error" }
  | { status: "checking"; since: number }
  | { status: "connected"; added: ReadonlySet<string> };

// 카카오에서 연결하지 못하고 돌아온 이유 (?calendar=) → 연결 창을 다시 열어서 보여줘요.
const FAIL_MESSAGES: Record<string, string> = {
  cancelled: "연결을 취소했어요. 다시 하려면 아래 버튼을 눌러 주세요.",
  consent: "동의 화면에서 톡캘린더가 선택되지 않아 연결하지 못했어요. 이번에는 꼭 체크해 주세요!",
  login: "로그인 정보를 확인하지 못했어요. 다시 시도해 주세요.",
  failed: "톡캘린더를 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
};

async function fetchState(): Promise<CalendarState> {
  if (!hasLoginCookie()) return { status: "guest" };
  try {
    const response = await fetch("/kakao-calendar", { signal: AbortSignal.timeout(15_000) });
    if (response.status === 401) return { status: "guest" };
    if (!response.ok) return { status: "error" };
    const data = (await response.json()) as CalendarStatus;
    return data.connected
      ? { status: "connected", added: new Set(data.added) }
      : { status: "disconnected" };
  } catch {
    return { status: "error" };
  }
}

export function useKakaoCalendar(enabled = true) {
  const [state, setState] = useState<CalendarState>({ status: "guest" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null); // 연결 창 맨 위의 빨간 안내
  const [justConnected, setJustConnected] = useState(false); // 방금 연결하고 돌아옴 → 완료 창

  const refresh = useCallback(async () => {
    if (hasLoginCookie()) setState({ status: "checking", since: performance.now() });
    setState(await fetchState());
  }, []);

  /** 연결 창 열기 (이유가 있으면 같이 보여줘요) */
  const openDialog = useCallback((reason: string | null = null) => {
    setNotice(reason);
    setJustConnected(false);
    setDialogOpen(true);
  }, []);

  /** 창을 닫으면 완료 화면도 끝나요. (다음에 열면 연결 관리 화면) */
  const changeDialogOpen = useCallback((open: boolean) => {
    setDialogOpen(open);
    if (!open) setJustConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const url = new URL(window.location.href);
    const result = url.searchParams.get("calendar");
    if (result) {
      if (result === "connected") {
        // 구독 완료처럼 완료 창을 띄워요.
        // eslint-disable-next-line react-hooks/set-state-in-effect -- 주소의 결과 값은 화면이 뜬 뒤에만 읽을 수 있어요
        setNotice(null);
        setJustConnected(true);
        setDialogOpen(true);
        // 대회 상세에서 연결했으면 누르던 카드로 돌아가요.
        document.getElementById("detail-calendar")?.scrollIntoView({ block: "center" });
      } else {
        openDialog(FAIL_MESSAGES[result] ?? FAIL_MESSAGES.failed);
      }
      url.searchParams.delete("calendar");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }

    void refresh();
  }, [enabled, refresh, openDialog]);

  const markAdded = useCallback((key: string) => {
    setState((current) =>
      current.status === "connected"
        ? { ...current, added: new Set(current.added).add(key) }
        : current,
    );
  }, []);

  /** 연결이 끊겼거나(disconnected) 로그아웃됐을 때(guest) 처음 상태로 */
  const reset = useCallback((status: "guest" | "disconnected") => setState({ status }), []);

  return {
    state,
    refresh,
    markAdded,
    reset,
    dialogOpen,
    setDialogOpen: changeDialogOpen,
    notice,
    openDialog,
    justConnected,
  };
}

export type KakaoCalendar = ReturnType<typeof useKakaoCalendar>;
