"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowRight, CalendarDays, LayoutGrid, List } from "lucide-react";
import type { MarathonListData } from "@/lib/marathons";
import { CalendarAddDialog } from "@/components/dialog/dialog-calendar-add";
import { KakaoCalendarButton } from "@/components/calendar/kakao-calendar-button";
import { KakaoCalendarDialog } from "@/components/dialog/dialog-kakao-calendar";
import { useCalendarAdd } from "@/components/calendar/use-calendar-add";
import { useKakaoCalendar } from "@/components/calendar/use-kakao-calendar";
import { MarathonCard } from "@/components/marathon/marathon-card";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";
import {
  MarathonListItem,
  MarathonRowList,
} from "@/components/marathon/marathon-list-item";

// ⚠️ SEO: 첫 화면(서버 HTML)은 항상 "목록 보기"로 그려서 모든 대회 링크가 HTML에 들어가요.
//    주소의 ?view=grid는 화면이 뜬 뒤 브라우저에서 적용해요.
//    (useSearchParams를 쓰면 이 부분이 서버 HTML에서 빠져서 쓰지 않아요)

type ViewMode = "list" | "grid";

export function MarathonExplorer({
  items,
  today,
  title = "마라톤 리스트",
  countLabel = "대회가",
  flatLabel,
  tone = "brand",
  showCalendar = false,
}: {
  items: MarathonListData[];
  today: string; // "2026-12-02" (한국 시간, 서버에서 계산)
  title?: string; // 목록 제목
  countLabel?: string; // "현재 ○○ 102개 있습니다"의 ○○
  flatLabel?: string; // 있으면 월별로 묶지 않고 한 상자로 (예: "마감이 가까운 순")
  tone?: SectionTone;
  showCalendar?: boolean; // 대회마다 톡캘린더 추가 버튼 (톡캘린더를 연결한 회원에게만 보여요)
}) {
  const t = TONES[tone];
  const calendar = useKakaoCalendar(showCalendar);
  const adder = useCalendarAdd(calendar);
  const canAdd = showCalendar && calendar.state.status === "connected";
  const [view, setView] = useState<ViewMode>("list");

  // 1) 화면이 뜬 뒤 주소의 보기 방식을 읽어요.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("view") === "grid") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 서버 HTML은 목록 보기로 고정하고, 주소 값은 화면이 뜬 뒤에 반영해요
      setView("grid");
    }
  }, []);

  // 2) 보기 방식을 주소에 남겨요. (공유용 / canonical은 각 페이지 주소)
  const changeView = (next: ViewMode) => {
    setView(next);
    // 다른 주소 값(예: 검색어 ?q=)은 그대로 두고 view만 바꿔요
    const params = new URLSearchParams(window.location.search);
    if (next === "grid") params.set("view", "grid");
    else params.delete("view");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `?${query}` : window.location.pathname,
    );
  };

  // 월별로 묶기 (flatLabel이 있으면 한 상자)
  const groups = useMemo(() => {
    if (flatLabel) return [["", items] as const];
    const map = new Map<string, MarathonListData[]>();
    for (const item of items) {
      const key = item.startDate.slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()];
  }, [items, flatLabel]);

  return (
    <div>
      {showCalendar && (
        <>
          <KakaoCalendarDialog calendar={calendar} />
          <CalendarAddDialog adder={adder} />
        </>
      )}

      {/* 제목 · 보기 전환 (runzoa.com 마라톤 리스트와 같은 모양) */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="paperlogy-semibold text-2xl">{title}</h2>
          <p className="mt-1 nanum-regular text-sm text-muted-foreground">
            오늘은 {formatToday(today)}입니다. 현재 {countLabel}{" "}
            <strong className={cn("nanum-bold", t.text)}>
              {items.length.toLocaleString("ko-KR")}
            </strong>
            개 있습니다.
          </p>
        </div>

        <div
          role="group"
          aria-label="보기 방식"
          className="flex rounded-full border bg-background p-1"
        >
          <ViewButton
            active={view === "list"}
            onClick={() => changeView("list")}
            label="목록"
            icon={<List className="size-4" aria-hidden="true" />}
          />
          <ViewButton
            active={view === "grid"}
            onClick={() => changeView("grid")}
            label="카드"
            icon={<LayoutGrid className="size-4" aria-hidden="true" />}
          />
        </div>
      </div>

      {items.length === 0 && (
        <div className="rounded-2xl border border-dashed py-16 text-center">
          <p className="nanum-bold text-base">지금은 해당하는 대회가 없어요.</p>
          <p className="mt-1 nanum-regular text-sm text-muted-foreground">
            <Link
              href="/marathon"
              className="nanum-bold text-foreground underline-offset-4 hover:underline"
            >
              전체 대회 일정
            </Link>
            에서 다른 대회를 확인해 보세요.
          </p>
        </div>
      )}

      {/* 목록: 메인 섹션처럼 상자 맨 위에 제목 줄 (월별 또는 한 상자) */}
      <div className="space-y-8">
        {items.length > 0 &&
          groups.map(([monthKey, groupItems]) => {
            const headingId = monthKey ? `month-${monthKey}` : "list-all";
            return (
              <section
                key={headingId}
                aria-labelledby={headingId}
                className="overflow-hidden rounded-2xl border bg-background"
              >
                <div
                  className={cn(
                    "flex items-center gap-2 border-b px-5 py-3 nanum-regular text-xs text-muted-foreground sm:px-6",
                    t.bar,
                  )}
                >
                  <CalendarDays
                    className={cn("size-4", t.text)}
                    aria-hidden="true"
                  />
                  <h2 id={headingId} className="flex items-center gap-1">
                    {monthKey ? formatMonth(monthKey) : flatLabel}
                    <strong className={cn("nanum-bold", t.text)}>
                      {groupItems.length}개
                    </strong>
                  </h2>
                  {monthKey && (
                    <Link
                      href={`/marathon/month/${monthKey}`}
                      className={cn(
                        "ml-auto inline-flex items-center gap-1 nanum-bold hover:underline",
                        t.text,
                      )}
                    >
                      <span className="sr-only">
                        {formatMonth(monthKey)} 마라톤{" "}
                      </span>
                      월별보기
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>

                {view === "list" ? (
                  <MarathonRowList>
                    {groupItems.map((item) => (
                      <li
                        key={item.slug}
                        className="relative min-w-0 bg-background [--calendar-gap:20px]"
                      >
                        <MarathonListItem
                          item={item}
                          tone={tone}
                          hasAction={canAdd}
                        />
                        {/* 줄 전체가 링크라서 버튼은 링크 밖에 두고, 비워둔 자리 위에 올려요.
                            디데이 버튼과의 간격은 위 <li>의 --calendar-gap 숫자만 바꾸면 돼요 */}
                        {canAdd && !item.cancelled && (
                          <KakaoCalendarButton
                            item={item}
                            adder={adder}
                            variant="row"
                            className="absolute right-2 bottom-2 size-14 sm:inset-y-0 sm:right-[calc(56px+var(--calendar-gap))] sm:my-auto sm:h-16 sm:w-12"
                          />
                        )}
                      </li>
                    ))}
                  </MarathonRowList>
                ) : (
                  <ol className="grid gap-4 p-4 sm:p-5 xl:grid-cols-2">
                    {groupItems.map((item) => (
                      <li key={item.slug}>
                        <MarathonCard
                          item={item}
                          action={
                            canAdd &&
                            !item.cancelled && (
                              <KakaoCalendarButton
                                item={item}
                                adder={adder}
                                variant="badge"
                              />
                            )
                          }
                        />
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            );
          })}
      </div>
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 nanum-bold text-xs transition-colors",
        active
          ? "bg-brand text-brand-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/** "2026-12-02" → "12월 2일 수요일" */
function formatToday(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  const weekday = ["일", "월", "화", "수", "목", "금", "토"][
    new Date(`${date}T00:00:00Z`).getUTCDay()
  ];
  return `${month}월 ${day}일 ${weekday}요일`;
}

function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  return `${year}년 ${Number(month)}월`;
}
