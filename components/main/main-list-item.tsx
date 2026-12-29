import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, Tag } from "lucide-react";

import { StatusBadge, getStatusLabel } from "@/components/marathon/marathon-status-badge";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";
import type { MarathonListData } from "@/lib/marathons";
import { cn } from "@/lib/utils";

// 대회 한 칸 (메인 섹션 · 대회 상세의 "다른 대회"): 대회명 + 지역명 · 종목
// 마라톤 페이지의 목록은 components/marathon/marathon-list-item.tsx에 따로 있어요.
// <li> 안에 넣고, 2열 목록은 <MainRowList>로 감싸세요.

export function MainListItem({
  item,
  badge,
  sideLabel,
  openingLabel,
  tone = "brand",
}: {
  item: MarathonListData;
  badge?: string; // 배지 글자를 직접 정할 때 (없으면 접수 상태 / 대회취소)
  sideLabel?: string; // 오른쪽 작은 글씨 (없으면 D-day)
  openingLabel?: string; // 종목 대신 보여줄 접수 시작 날짜 (접수예정 섹션)
  tone?: SectionTone;
}) {
  const t = TONES[tone];
  const badgeLabel = badge ?? getStatusLabel(item);
  const side = sideLabel ?? item.sideLabel ?? item.dday;

  return (
    <Link
      href={`/marathon/${item.slug}`}
      className={cn(
        "group flex min-h-20 min-w-0 items-center gap-2.5 px-3 py-3.5 transition-colors sm:gap-4 sm:px-5",
        t.rowHover,
      )}
    >
      {/* 날짜 (모바일에서는 제목이 덜 잘리게 좁게) */}
      <time
        dateTime={item.startDate}
        className="w-[54px] shrink-0 border-r pr-1.5 text-center sm:w-[74px] sm:pr-4"
      >
        <span className={cn("block paperlogy-semibold text-base tabular-nums sm:text-lg", t.text)}>
          {/* 월만 나온 대회예정("2027-05")은 "5월 / 날짜 미정" */}
          {item.weekday
            ? item.startDate.slice(5).replace("-", ".")
            : `${Number(item.startDate.slice(5, 7))}월`}
        </span>
        <span className="block nanum-regular text-[11px] text-muted-foreground">
          {item.weekday ? `${item.weekday}요일` : "날짜 미정"}
        </span>
      </time>

      {/* 대회명 · 지역 · 종목 */}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          {badgeLabel && <StatusBadge label={badgeLabel} />}
          <h3
            className={cn(
              "min-w-0 truncate paperlogy-semibold text-base transition-colors sm:text-lg",
              t.titleHover,
              item.cancelled && "text-muted-foreground line-through",
            )}
          >
            {item.name}
          </h3>
        </div>
        <div className="mt-1 flex min-w-0 items-center gap-3 nanum-regular text-xs text-muted-foreground">
          {/* 접수 시작 날짜가 나오는 섹션은 모바일에서 지역을 숨겨요 */}
          <p className={cn("flex shrink-0 items-center gap-1.5", openingLabel && "max-sm:hidden")}>
            <MapPin className="size-3.5 shrink-0 text-rose-500" aria-hidden="true" />
            {item.region}
          </p>
          {openingLabel ? (
            <p className="flex min-w-0 items-center gap-1.5">
              <CalendarCheck className="size-3.5 shrink-0 text-blue-500" aria-hidden="true" />
              <span className="truncate">{openingLabel}</span>
            </p>
          ) : (
            item.distances.length > 0 && (
              <p className="flex min-w-0 items-center gap-1.5">
                <Tag className="size-3.5 shrink-0 text-violet-500" aria-hidden="true" />
                <span className="truncate">{item.distances.join(", ")}</span>
              </p>
            )
          )}
        </div>
      </div>

      {/* 오른쪽 */}
      <div className="hidden shrink-0 flex-col items-center gap-1.5 sm:flex">
        {side && (
          <span className={cn("whitespace-nowrap nanum-bold text-[11px]", t.text)}>{side}</span>
        )}
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full border transition-colors",
            t.arrow,
          )}
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

/** 2열 목록 틀. 대회 수가 홀수면 빈칸을 배경색으로 채워요. (extra로 배너 등을 넣을 수 있어요) */
export function MainRowList({
  count,
  extra,
  children,
}: {
  count: number;
  extra?: React.ReactNode; // 홀수일 때 빈칸에 넣을 <li> (없으면 빈 칸)
  children: React.ReactNode;
}) {
  return (
    <ul className="grid gap-px bg-border md:grid-cols-2">
      {children}
      {count % 2 === 1 &&
        (extra ?? <li aria-hidden="true" className="hidden bg-background md:block" />)}
    </ul>
  );
}
