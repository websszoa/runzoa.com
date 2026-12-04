"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import type { KakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import {
  type CalendarKind,
  type CalendarProgress,
  type CalendarStep,
  type SavedEntry,
  calendarKey,
} from "@/lib/kakao/types";

// 톡캘린더에 대회일 · 접수 시작일 추가하기 (대회 상세의 캘린더 추가 카드)
// 버튼을 누르면 추가 창이 바로 열리고, 같은 창이 진행 상황 → 결과로 바뀌어요.

const TIMEOUT_MS = 45_000;

type AddTarget = { slug: string; name: string; kind: CalendarKind };

export type AddJob = {
  item: AddTarget;
  step: CalendarStep;
  result:
    | { type: "done"; alreadyAdded: boolean; saved: SavedEntry[] }
    | { type: "error"; message: string }
    | null; // null: 추가하는 중
};

export function useCalendarAdd(calendar: KakaoCalendar) {
  const [job, setJob] = useState<AddJob | null>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false); // 추가하는 도중에 창을 닫았는지 확인용

  const changeOpen = (next: boolean) => {
    openRef.current = next;
    setOpen(next);
  };

  const add = async (item: AddTarget) => {
    // 연결하지 않은 사람에게는 연결 창을 열어요.
    if (calendar.state.status !== "connected") {
      calendar.openDialog();
      return;
    }

    const finish = (result: NonNullable<AddJob["result"]>) =>
      setJob((current) => current && { ...current, result });
    const reconnect = (status: "guest" | "disconnected", message: string) => {
      changeOpen(false);
      setJob(null);
      calendar.reset(status);
      calendar.openDialog(message);
    };
    const fail = (message: string) => {
      finish({ type: "error", message });
      if (!openRef.current) toast.error(message, { description: item.name });
    };

    setJob({ item, step: "login", result: null });
    changeOpen(true);
    try {
      const result = await requestAdd(item, (step) =>
        setJob((current) => current && { ...current, step }),
      );
      if (result === "guest") {
        reconnect("guest", "로그인이 풀렸어요. 다시 로그인해 주세요.");
      } else if (result.type === "done") {
        calendar.markAdded(calendarKey(item.slug, item.kind));
        finish(result);
        // 창을 닫고 기다린 사람에게는 알림으로 알려줘요.
        if (!openRef.current) {
          toast.success("톡캘린더에 추가했어요.", { description: item.name });
        }
      } else if (result.reconnect) {
        reconnect("disconnected", result.message);
      } else {
        fail(result.message);
      }
    } catch {
      fail("응답을 받지 못했어요. 톡캘린더에 추가됐는지 먼저 확인해 주세요.");
    }
  };

  return {
    job,
    open,
    setOpen: changeOpen,
    add,
    /** 이 일정을 추가하는 중인지 */
    isAdding: (slug: string, kind: CalendarKind) =>
      job?.result === null && job.item.slug === slug && job.item.kind === kind,
    isAdded: (slug: string, kind: CalendarKind) =>
      calendar.state.status === "connected" && calendar.state.added.has(calendarKey(slug, kind)),
    isBusy: job !== null && job.result === null, // 한 번에 하나씩만 추가해요
  };
}

export type CalendarAdd = ReturnType<typeof useCalendarAdd>;

/** 서버가 한 줄씩 보내는 진행 상황을 읽고, 마지막 결과를 돌려줘요. */
async function requestAdd(
  { slug, kind }: AddTarget,
  onStep: (step: CalendarStep) => void,
): Promise<Exclude<CalendarProgress, { type: "step" }> | "guest"> {
  const response = await fetch("/kakao-calendar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, kind }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 401) return "guest";
  if (!response.ok || !response.body) {
    return { type: "error", message: "추가하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) throw new Error("결과를 받기 전에 연결이 끊겼어요.");
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const progress = JSON.parse(line) as CalendarProgress;
      if (progress.type !== "step") return progress;
      onStep(progress.step);
    }
  }
}
