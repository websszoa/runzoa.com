"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { CalendarSync, Eraser, Link2, LoaderCircle, Save, Unlink } from "lucide-react";
import { toast } from "sonner";

import {
  clearNaverCalendarRecords,
  disconnectNaverCalendar,
  getNaverCalendarStatus,
  saveNaverCalendarId,
  syncNaverCalendarNow,
} from "@/app/admin/naver-calendar/actions";
import { MemberPanel, formatKoreanDate } from "@/components/member/member-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { SharedCalendarStatus, SharedKind } from "@/lib/naver/shared-calendar";
import { cn } from "@/lib/utils";

// 네이버 공유 캘린더 (/admin/naver-calendar)
// 런조아 전용 네이버 계정을 연결하고 공유 캘린더 ID를 넣어 두면, 접수 시작일은 접수 캘린더에, 대회일은 대회 캘린더에 들어가요.
// ID가 없는 캘린더에는 넣지 않아요. (기본 캘린더 = 개인 일정에 잘못 들어가지 않게)
// 하루 한 번 자동으로 넣고(vercel.json), 대회를 추가하고 배포한 뒤 바로 넣고 싶으면 "지금 넣기"를 눌러요.

const RESULT_MESSAGES: Record<string, string> = {
  connected: "네이버 계정을 연결했어요.",
  cancelled: "네이버 연결을 취소했어요.",
  failed: "네이버 계정을 연결하지 못했어요. 다시 시도해 주세요.",
  config: "네이버 로그인 설정(NAVER_CLIENT_ID)이 없어요.",
};

const format = (count: number) => count.toLocaleString("ko-KR");

const CALENDARS: { kind: SharedKind; label: string; placeholder: string }[] = [
  { kind: "registration", label: "접수 캘린더", placeholder: "런조아 접수일정 캘린더 ID" },
  { kind: "race", label: "대회 캘린더", placeholder: "런조아 대회일정 캘린더 ID" },
];

export function AdminNaverCalendar() {
  const [status, setStatus] = useState<SharedCalendarStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const load = useCallback(async () => {
    const result = await getNaverCalendarStatus();
    if (result.ok) {
      setStatus(result.data);
      setError(null);
    } else setError(result.message);
  }, []);

  useEffect(() => {
    // 연결하고 돌아온 결과 (?result=) → 알려주고 주소에서 지워요.
    const url = new URL(window.location.href);
    const result = url.searchParams.get("result");
    if (result) {
      const message = RESULT_MESSAGES[result] ?? RESULT_MESSAGES.failed;
      if (result === "connected") toast.success(message);
      else toast.error(message);
      url.searchParams.delete("result");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 관리자 확인이 끝난 뒤 서버 함수로만 불러올 수 있어요
    void load();
  }, [load]);

  const sync = () =>
    startTransition(async () => {
      const result = await syncNaverCalendarNow();
      if (!result.ok) return void toast.error(result.message);
      const data = result.data;
      if (data.status === "not_connected") toast.error("먼저 네이버 계정을 연결해 주세요.");
      else if (data.status === "no_calendar") toast.error("먼저 공유 캘린더 ID를 저장해 주세요.");
      else if (data.status === "reconnect")
        toast.error("네이버 연결이 만료됐거나 캘린더 권한이 없어요. 다시 연결해 주세요.");
      else if (data.failed > 0)
        toast.error(`${data.added}개 넣고 ${data.failed}개는 실패했어요: ${data.errors[0]}`);
      else if (data.added === 0) toast.success("새로 넣을 일정이 없어요.");
      else
        toast.success(
          `${format(data.added)}개를 넣었어요.${data.remaining ? ` 남은 ${format(data.remaining)}개는 한 번 더 눌러 주세요.` : ""}`,
        );
      await load();
    });

  const saveCalendarId = (kind: SharedKind, formData: FormData) =>
    startTransition(async () => {
      const result = await saveNaverCalendarId(kind, String(formData.get("calendarId") ?? ""));
      if (!result.ok) return void toast.error(result.message);
      toast.success("캘린더 ID를 저장했어요.");
      await load();
    });

  const clearRecords = (kind: SharedKind, label: string) =>
    startTransition(async () => {
      if (
        !window.confirm(
          `${label}에 넣은 기록을 지울까요? 다음에 넣을 때 그 일정을 모두 다시 넣어요. (네이버 캘린더의 일정은 지워지지 않아요)`,
        )
      )
        return;
      const result = await clearNaverCalendarRecords(kind);
      if (!result.ok) return void toast.error(result.message);
      toast.success("넣은 기록을 지웠어요.");
      await load();
    });

  const disconnect = () =>
    startTransition(async () => {
      if (!window.confirm("네이버 계정 연결을 해제할까요? 이미 넣은 일정은 그대로 남아요.")) return;
      const result = await disconnectNaverCalendar();
      if (!result.ok) return void toast.error(result.message);
      toast.success("연결을 해제했어요.");
      await load();
    });

  return (
    <MemberPanel
      id="admin-naver-calendar"
      title="네이버 공유 캘린더"
      description="런조아 전용 네이버 계정의 공유 캘린더에 접수 시작일과 대회일을 따로 넣어요. 하루 한 번 자동으로 넣고, 대회를 추가한 뒤 바로 넣고 싶으면 '지금 넣기'를 눌러 주세요."
    >
      {error ? (
        <p className="py-6 nanum-regular text-sm text-destructive">{error}</p>
      ) : !status ? (
        <div className="space-y-3 py-6">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-6 w-1/3" />
        </div>
      ) : (
        <>
          {/* 연결 상태 */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b py-5">
            <p className="flex items-center gap-2 nanum-bold text-sm">
              <span
                className={cn(
                  "size-2 rounded-full",
                  status.connected ? "bg-emerald-500" : "bg-gray-400",
                )}
                aria-hidden="true"
              />
              {status.connected
                ? `연결됨 · ${status.email ?? "네이버 계정"}`
                : "연결된 네이버 계정이 없어요"}
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/admin/naver-calendar/connect"
                className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-lg nanum-bold")}
              >
                <Link2 aria-hidden="true" />
                {status.connected ? "다시 연결" : "전용 계정 연결"}
              </a>
              {status.connected && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={disconnect}
                    disabled={pending}
                    className="h-10 rounded-lg nanum-bold text-muted-foreground"
                  >
                    <Unlink aria-hidden="true" />
                    해제
                  </Button>
                  {/* 캘린더 ID가 없으면 눌렀을 때 안내 토스트가 떠요 */}
                  <Button
                    type="button"
                    onClick={sync}
                    disabled={pending}
                    className="h-10 rounded-lg bg-brand px-4 nanum-bold text-brand-foreground hover:bg-brand/90"
                  >
                    {pending ? (
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                    ) : (
                      <CalendarSync aria-hidden="true" />
                    )}
                    지금 넣기
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* 일정을 넣을 캘린더 2개 */}
          {status.connected &&
            CALENDARS.map(({ kind, label, placeholder }) => {
              const calendar = status.calendars[kind];
              return (
                <form
                  key={kind}
                  action={(formData) => saveCalendarId(kind, formData)}
                  className="space-y-2 border-b py-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <label htmlFor={`naver-calendar-${kind}`} className="nanum-bold text-sm">
                      {label} ID
                    </label>
                    <span className="nanum-regular text-xs text-muted-foreground">
                      넣은 일정 {format(calendar.added)}개
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      id={`naver-calendar-${kind}`}
                      name="calendarId"
                      defaultValue={calendar.calendarId ?? ""}
                      key={calendar.calendarId ?? ""}
                      placeholder={placeholder}
                      required
                      maxLength={200}
                      className="h-10 rounded-lg px-3 nanum-regular"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={pending}
                      className="h-10 rounded-lg nanum-bold"
                    >
                      <Save aria-hidden="true" />
                      저장
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="nanum-regular text-xs text-muted-foreground">
                      {calendar.calendarId
                        ? "이 캘린더에 일정을 넣어요."
                        : "ID를 저장하기 전에는 넣지 않아요. (기본 캘린더에 잘못 들어가지 않게)"}
                    </p>
                    {calendar.added + calendar.uncertain > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => clearRecords(kind, label)}
                        disabled={pending}
                        className="h-8 rounded-lg px-2 nanum-bold text-xs text-muted-foreground"
                      >
                        <Eraser aria-hidden="true" />
                        넣은 기록 지우기
                      </Button>
                    )}
                  </div>
                  {calendar.uncertain > 0 && (
                    <p className="nanum-regular text-xs text-amber-700">
                      응답을 받지 못한 일정이 {format(calendar.uncertain)}개 있어요. 네이버 캘린더에
                      들어갔는지 확인해 주세요. (두 번 들어가지 않게 다시 넣지는 않아요)
                    </p>
                  )}
                </form>
              );
            })}

          {/* 숫자 */}
          <dl className="grid grid-cols-2 gap-4 border-b py-5 nanum-regular text-xs text-muted-foreground">
            <Count label="넣을 일정" value={`${format(status.pending.length)}개`} />
            <Count
              label="마지막으로 넣은 날"
              value={status.lastSyncedAt ? formatKoreanDate(status.lastSyncedAt) : "-"}
            />
          </dl>

          {/* 아직 안 넣은 일정 */}
          {status.pending.length > 0 && (
            <ul className="divide-y">
              {status.pending.map((t) => (
                <li
                  key={`${t.kind}-${t.slug}-${t.startDate}`}
                  className="flex items-center gap-4 py-3 nanum-regular text-sm"
                >
                  <span className="w-28 shrink-0 tabular-nums text-muted-foreground">
                    {t.startDate}
                    {t.startTime && ` ${t.startTime}`}
                  </span>
                  <span className="min-w-0 truncate">
                    {t.kind === "race" ? "[대회] " : t.additional ? "[추가접수] " : "[접수] "}
                    {t.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </MemberPanel>
  );
}

function Count({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="mt-1 nanum-bold text-[15px] text-foreground tabular-nums">{value}</dd>
    </div>
  );
}
