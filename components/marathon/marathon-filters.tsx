"use client";

import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { MarathonListData } from "@/lib/marathons";

// 대회 목록 옵션 (종류 · 접수 상태 · 개최 월 · 지역 · 종목 · 규모 · 정렬)
// PC는 목록 위 상자, 모바일은 아래에서 올라오는 창으로 보여줘요. (예전 runzoa.com 마라톤 리스트와 같은 방식)
// 주소 값(type, status, region, scale)은 예전 /marathon-list와 같아서 예전 링크의 조건도 그대로 적용돼요.
// 국내·해외는 목록 위 탭(marathon-explorer.tsx)에서 먼저 나누고, 여기에는 그 대회만 들어와요.
// 그래서 "개최 지역"은 국내면 시·도, 해외면 나라별로 나와요.

const ALL = "all";
export const OVERSEAS = "해외"; // 예전 링크 ?region=해외 → 해외 탭으로 열어요

const FILTER_KEYS = ["type", "status", "month", "region", "distance", "scale", "sort"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

export type MarathonFilters = Record<FilterKey, string>;
type FilterOption = { value: string; label: string };
export type FilterOptions = Record<FilterKey, FilterOption[]>;

export const DEFAULT_FILTERS: MarathonFilters = {
  type: ALL,
  status: ALL,
  month: ALL,
  region: ALL,
  distance: ALL,
  scale: ALL,
  sort: "asc",
};

const LABELS: Record<FilterKey, string> = {
  type: "대회 종류",
  status: "접수 상태",
  month: "개최 월",
  region: "개최 지역",
  distance: "종목",
  scale: "개최 규모",
  sort: "개최일 정렬",
};

const STATUSES = [
  { value: "open", label: "접수중" },
  { value: "upcoming", label: "접수예정" },
  { value: "undecided", label: "접수미정" },
  { value: "closed", label: "접수마감" },
];

// 종목 이름은 대문자로 맞춰져 있어요. "5KM_학생", "실내 5KM"은 5km지만 "15KM", "7.5KM"은 아니에요.
const DISTANCES = [
  { value: "5k", label: "5km", pattern: /(^|[^\d.])5KM?(?![A-Z])/ },
  { value: "10k", label: "10km", pattern: /(^|[^\d.])10KM?(?![A-Z])/ },
  { value: "half", label: "하프", pattern: /HALF|하프/ },
  { value: "full", label: "풀", pattern: /FULL|풀/ },
];

const SCALES = [
  { value: "5천명 이하", matches: (n: number) => n <= 5_000 },
  { value: "5천~1만명", matches: (n: number) => n > 5_000 && n <= 10_000 },
  { value: "1만~2만명", matches: (n: number) => n > 10_000 && n < 20_000 },
  { value: "2만명 이상", matches: (n: number) => n >= 20_000 },
];

/** 목록에 실제로 있는 값만 선택지로 만들어요. (해외 대회의 region은 나라 이름이에요) */
export function getFilterOptions(items: MarathonListData[]): FilterOptions {
  const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, "ko"));
  const regions = unique(items.map((item) => item.region));
  const overseasOnly = items.length > 0 && items.every((item) => item.overseas);
  const toOption = (value: string) => ({ value, label: value });

  return {
    type: [
      { value: ALL, label: "모든 종류" },
      ...unique(items.map((item) => item.type)).map(toOption),
    ],
    status: [{ value: ALL, label: "모든 상태" }, ...STATUSES],
    month: [
      { value: ALL, label: "모든 월" },
      ...unique(items.map((item) => item.startDate.slice(0, 7))).map((month) => ({
        value: month,
        label: `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`,
      })),
    ],
    region: [{ value: ALL, label: overseasOnly ? "모든 나라" : "모든 지역" }, ...regions.map(toOption)],
    distance: [
      { value: ALL, label: "모든 종목" },
      ...DISTANCES.map(({ value, label }) => ({ value, label })),
    ],
    scale: [{ value: ALL, label: "모든 규모" }, ...SCALES.map(({ value }) => toOption(value))],
    sort: [
      { value: "asc", label: "빠른순" },
      { value: "desc", label: "느린순" },
    ],
  };
}

/** 조건에 맞는 대회만 골라요. (items는 개최일 순) */
export function filterMarathons(
  items: MarathonListData[],
  filters: MarathonFilters,
): MarathonListData[] {
  const status = STATUSES.find((s) => s.value === filters.status)?.label;
  const distance = DISTANCES.find((d) => d.value === filters.distance)?.pattern;
  const scale = SCALES.find((s) => s.value === filters.scale)?.matches;

  const result = items.filter(
    (item) =>
      (filters.type === ALL || item.type === filters.type) &&
      (!status || item.status === status) &&
      (filters.month === ALL || item.startDate.startsWith(filters.month)) &&
      (filters.region === ALL || item.region === filters.region) &&
      (!distance || item.distances.some((name) => distance.test(name))) &&
      (!scale || (item.scale !== null && scale(item.scale))),
  );
  return filters.sort === "desc" ? result.reverse() : result;
}

/** 주소 → 옵션 (선택지에 없는 값은 무시해요) */
export function readFilters(params: URLSearchParams, options: FilterOptions): MarathonFilters {
  const filters = { ...DEFAULT_FILTERS };
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value && options[key].some((option) => option.value === value)) filters[key] = value;
  }
  return filters;
}

/** 옵션 → 주소 (기본값은 주소에 남기지 않아요) */
export function writeFilters(params: URLSearchParams, filters: MarathonFilters) {
  for (const key of FILTER_KEYS) {
    if (filters[key] === DEFAULT_FILTERS[key]) params.delete(key);
    else params.set(key, filters[key]);
  }
}

/** 선택지에 없는 값은 기본값으로 (국내↔해외 탭을 바꿨을 때) */
export function keepValidFilters(filters: MarathonFilters, options: FilterOptions): MarathonFilters {
  const next = { ...filters };
  for (const key of FILTER_KEYS) {
    if (!options[key].some((option) => option.value === next[key])) next[key] = DEFAULT_FILTERS[key];
  }
  return next;
}

export function MarathonFilterBar({
  filters,
  options,
  resultCount,
  onChange,
  overseas = false,
}: {
  filters: MarathonFilters;
  options: FilterOptions;
  resultCount: number;
  onChange: (next: MarathonFilters) => void;
  overseas?: boolean; // 해외 탭이면 "개최 지역" 대신 "개최 국가"
}) {
  const [open, setOpen] = useState(false);
  const activeCount = FILTER_KEYS.filter((key) => filters[key] !== DEFAULT_FILTERS[key]).length;
  const reset = () => onChange(DEFAULT_FILTERS);

  const renderSelect = (key: FilterKey) => (
    <FilterSelect
      key={key}
      label={key === "region" && overseas ? "개최 국가" : LABELS[key]}
      value={filters[key]}
      options={options[key]}
      onChange={(value) => onChange({ ...filters, [key]: value })}
    />
  );

  return (
    <>
      {/* 모바일: 버튼을 누르면 아래에서 올라오는 창 */}
      <div className="mb-6 sm:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={<Button variant="outline" size="lg" className="w-full nanum-bold" />}
          >
            <SlidersHorizontal aria-hidden="true" />
            옵션 설정
            {activeCount > 0 && (
              <Badge className="min-w-5 bg-brand px-1.5 text-brand-foreground">
                <span className="sr-only">적용된 옵션 </span>
                {activeCount}
              </Badge>
            )}
          </SheetTrigger>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="max-h-[88dvh] gap-0 rounded-t-2xl"
          >
            <SheetHeader className="border-b px-5 py-4">
              <SheetTitle className="paperlogy-semibold text-lg">옵션 설정</SheetTitle>
              <SheetDescription className="nanum-regular">
                원하는 조건을 골라 대회를 찾아보세요.
              </SheetDescription>
            </SheetHeader>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 overflow-y-auto px-5 py-5">
              {FILTER_KEYS.map(renderSelect)}
            </div>
            <SheetFooter className="grid grid-cols-[auto_minmax(0,1fr)] border-t px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button
                variant="outline"
                size="lg"
                className="px-4 nanum-bold"
                onClick={reset}
                disabled={activeCount === 0}
              >
                <RotateCcw aria-hidden="true" />
                초기화
              </Button>
              <SheetClose
                render={
                  <Button
                    size="lg"
                    className="bg-brand nanum-bold text-brand-foreground hover:bg-brand/85"
                  />
                }
              >
                {resultCount.toLocaleString("ko-KR")}개 대회 보기
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* PC · 태블릿: 목록 위 상자 */}
      <div
        role="group"
        aria-label="대회 옵션 설정"
        className="mb-8 hidden grid-cols-4 gap-3 rounded-2xl border bg-background p-5 sm:grid xl:grid-cols-[repeat(7,minmax(0,1fr))_auto]"
      >
        {FILTER_KEYS.map(renderSelect)}
        <Button
          variant="outline"
          className="self-end nanum-bold"
          onClick={reset}
          disabled={activeCount === 0}
        >
          <RotateCcw aria-hidden="true" />
          초기화
        </Button>
      </div>
    </>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 nanum-regular text-xs text-muted-foreground" aria-hidden="true">
        {label}
      </p>
      <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger aria-label={label} className="w-full min-w-0 nanum-regular">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="max-h-72 nanum-regular">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
