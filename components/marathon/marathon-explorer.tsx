"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowRight, CalendarDays, Globe, LayoutGrid, List, MapPin, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MarathonListData } from "@/lib/marathons";
import { MarathonCard } from "@/components/marathon/marathon-card";
import {
  DEFAULT_FILTERS,
  MarathonFilterBar,
  OVERSEAS,
  filterMarathons,
  getFilterOptions,
  keepValidFilters,
  readFilters,
  writeFilters,
  type MarathonFilters,
} from "@/components/marathon/marathon-filters";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";
import {
  MarathonListItem,
  MarathonRowList,
} from "@/components/marathon/marathon-list-item";

// ⚠️ SEO: 첫 화면(서버 HTML)은 항상 "목록 보기"로 그려서 모든 대회 링크가 HTML에 들어가요.
//    주소의 ?view=grid와 옵션(?region=서울 등)은 화면이 뜬 뒤 브라우저에서 적용해요.
//    (useSearchParams를 쓰면 이 부분이 서버 HTML에서 빠져서 쓰지 않아요)

type ViewMode = "list" | "grid";
type Scope = "domestic" | "overseas"; // 국내 · 해외 탭 (옵션 설정이 있는 /marathon에서만)

export function MarathonExplorer({
  items,
  today,
  title = "마라톤 리스트",
  countLabel = "대회가",
  flatLabel,
  tone = "brand",
  filterable = false,
  showOpeningDday = false,
  showRegistrationOpen = false,
}: {
  items: MarathonListData[];
  today: string; // "2026-12-02" (한국 시간, 서버에서 계산)
  title?: string; // 목록 제목
  countLabel?: string; // "현재 ○○ 102개 있습니다"의 ○○
  flatLabel?: string; // 있으면 월별로 묶지 않고 한 상자로 (예: "마감이 가까운 순")
  tone?: SectionTone;
  filterable?: boolean; // 옵션 설정(종류·지역·종목 등)을 보여줄지
  showOpeningDday?: boolean; // 접수예정 배지 옆에 접수 시작 D-day (파란 테두리) — 대회일정 /marathon만
  showRegistrationOpen?: boolean; // 목록 보기에서 규모 대신 접수 시작 일시 — 접수예정 /marathon/upcoming만
}) {
  const t = TONES[tone];
  const [view, setView] = useState<ViewMode>("list");
  const [filters, setFilters] = useState<MarathonFilters>(DEFAULT_FILTERS);
  const [scope, setScope] = useState<Scope>("domestic"); // 기본은 국내
  const [query, setQuery] = useState(""); // 검색어 (옵션 설정 아래 검색 바)

  // 국내·해외 탭으로 먼저 나눠요. (탭이 없는 페이지는 전체)
  const scopedItems = useMemo(
    () =>
      filterable
        ? items.filter((item) => (scope === "overseas" ? item.overseas : !item.overseas))
        : items,
    [filterable, items, scope],
  );
  const options = useMemo(() => getFilterOptions(scopedItems), [scopedItems]);
  const hasOverseas = useMemo(() => items.some((item) => item.overseas), [items]);

  // 1) 화면이 뜬 뒤 주소의 보기 방식과 옵션을 읽어요.
  //    ?scope=overseas 또는 예전 링크 ?region=해외 → 해외 탭
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 서버 HTML은 전체 목록으로 고정하고, 주소 값은 화면이 뜬 뒤에 반영해요
    setView(params.get("view") === "grid" ? "grid" : "list");
    if (!filterable) return;
    const overseas = params.get("scope") === "overseas" || params.get("region") === OVERSEAS;
    if (params.get("region") === OVERSEAS) params.delete("region");
    const nextScope: Scope = overseas ? "overseas" : "domestic";
    setScope(nextScope);
    const nextItems = items.filter((item) => (overseas ? item.overseas : !item.overseas));
    setFilters(readFilters(params, getFilterOptions(nextItems)));
  }, [filterable, items]);

  // 2) 보기 방식과 옵션을 주소에 남겨요. (공유용 / canonical은 각 페이지 주소)
  const changeView = (next: ViewMode) => {
    setView(next);
    updateUrl((params) => {
      if (next === "grid") params.set("view", "grid");
      else params.delete("view");
    });
  };
  const changeFilters = (next: MarathonFilters) => {
    setFilters(next);
    updateUrl((params) => writeFilters(params, next));
  };
  const changeScope = (next: Scope) => {
    if (next === scope) return;
    setScope(next);
    // 다른 탭에 없는 값(예: 국내 "서울" → 해외)은 기본값으로 돌려요
    const nextItems = items.filter((item) => (next === "overseas" ? item.overseas : !item.overseas));
    const nextFilters = keepValidFilters(filters, getFilterOptions(nextItems));
    setFilters(nextFilters);
    updateUrl((params) => {
      if (next === "overseas") params.set("scope", "overseas");
      else params.delete("scope");
      writeFilters(params, nextFilters);
    });
  };

  const visibleItems = useMemo(() => {
    if (!filterable) return scopedItems;
    const filtered = filterMarathons(scopedItems, filters);
    const terms = query.split(/\s+/).map(normalizeSearch).filter(Boolean);
    if (terms.length === 0) return filtered;
    return filtered.filter((item) => {
      const haystack = normalizeSearch(
        [item.name, item.region, item.venue, item.type, ...item.distances].filter(Boolean).join(" "),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [filterable, scopedItems, filters, query]);
  const isFiltered = visibleItems.length !== scopedItems.length;

  // 월별로 묶기 (flatLabel이 있으면 한 상자)
  const groups = useMemo(() => {
    if (flatLabel) return [["", visibleItems] as const];
    const map = new Map<string, MarathonListData[]>();
    for (const item of visibleItems) {
      const key = item.startDate.slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()];
  }, [visibleItems, flatLabel]);

  return (
    <div>
      {/* 제목 · 보기 전환 (runzoa.com 마라톤 리스트와 같은 모양) */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="paperlogy-semibold text-2xl">{title}</h2>
          <p
            aria-live="polite"
            className="mt-1 break-keep nanum-regular text-sm text-muted-foreground"
          >
            오늘은 {formatToday(today)}입니다.{" "}
            {isFiltered ? "조건에 맞는 대회가" : `현재 ${countLabel}`}{" "}
            <strong className={cn("nanum-bold", t.text)}>
              {visibleItems.length.toLocaleString("ko-KR")}
            </strong>
            개 있습니다.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 self-end">
        {filterable && hasOverseas && (
          <div
            role="group"
            aria-label="국내 · 해외"
            className="flex w-fit rounded-full border bg-background p-1"
          >
            <ViewButton
              active={scope === "domestic"}
              onClick={() => changeScope("domestic")}
              label="국내"
              icon={<MapPin className="size-4" aria-hidden="true" />}
            />
            <ViewButton
              active={scope === "overseas"}
              onClick={() => changeScope("overseas")}
              label="해외"
              icon={<Globe className="size-4" aria-hidden="true" />}
            />
          </div>
        )}
        <div
          role="group"
          aria-label="보기 방식"
          className="flex w-fit rounded-full border bg-background p-1"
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
      </div>

      {filterable && scopedItems.length > 0 && (
        <MarathonFilterBar
          filters={filters}
          options={options}
          resultCount={visibleItems.length}
          onChange={changeFilters}
          overseas={scope === "overseas"}
        />
      )}

      {/* 검색 바: 대회명 · 지역 · 장소 · 종목 (옵션 설정과 함께 적용) */}
      {filterable && scopedItems.length > 0 && (
        <div role="search" className="relative -mt-2 mb-8 sm:-mt-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="대회명, 지역, 장소로 검색"
            aria-label="목록에서 대회 검색"
            className="h-12 w-full rounded-2xl border bg-background pr-11 pl-11 nanum-regular text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="검색어 지우기"
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {scopedItems.length > 0 && visibleItems.length === 0 && (
        <div className="rounded-2xl border border-dashed px-6 py-16 text-center">
          <p className="nanum-bold text-base">조건에 맞는 대회가 없어요.</p>
          <p className="mt-1 nanum-regular text-sm text-muted-foreground">
            옵션이나 검색어를 바꾸거나 초기화해서 다시 찾아보세요.
          </p>
          <Button
            className="mt-5 bg-brand px-5 nanum-bold text-brand-foreground hover:bg-brand/85"
            onClick={() => {
              changeFilters(DEFAULT_FILTERS);
              setQuery("");
            }}
          >
            옵션 · 검색 초기화
          </Button>
        </div>
      )}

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
        {visibleItems.length > 0 &&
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
                      <li key={item.slug} className="min-w-0 bg-background">
                        <MarathonListItem
                          item={item}
                          tone={tone}
                          showOpeningDday={showOpeningDday}
                          showRegistrationOpen={showRegistrationOpen}
                        />
                      </li>
                    ))}
                  </MarathonRowList>
                ) : (
                  <ol className="grid grid-cols-1 gap-4 p-4 sm:p-5 xl:grid-cols-2">
                    {groupItems.map((item) => (
                      <li key={item.slug}>
                        <MarathonCard item={item} showOpeningDday={showOpeningDday} />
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

/** 다른 주소 값(예: 검색어 ?q=)은 그대로 두고 필요한 값만 바꿔요. */
/** 검색 비교용: 소문자 + 띄어쓰기·구두점 제거 ("3.15" = "315", lib/marathons.ts 검색과 같아요) */
function normalizeSearch(text: string): string {
  return text.toLowerCase().replace(/[\s.·・‧∙,\-_/()[\]'"]+/g, "");
}

function updateUrl(change: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search);
  change(params);
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    query ? `?${query}` : window.location.pathname,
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
