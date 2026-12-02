import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import type { MarathonListData } from "@/lib/marathons";
import { StatusBadge } from "@/components/marathon/marathon-status-badge";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";
import { cn } from "@/lib/utils";

// 대회 한 줄 — 사이트 전체 공통 (메인 섹션 · 대회일정 · 월별 페이지)
// 디자인은 이 파일만 고치면 모든 목록에 같이 반영돼요.
// <li> 안에 넣고, 목록은 <MarathonRowList>로 감싸세요.
// 데이터는 서버에서 toListData()로 만들어서 넘겨요. (브라우저 컴포넌트에서도 사용 가능)

export function MarathonListItem({
  item,
  badge,
  sideLabel,
  tone = "brand",
}: {
  item: MarathonListData;
  badge?: string; // 배지 글자를 직접 정할 때 (없으면 접수 상태 / 대회취소)
  sideLabel?: string; // 오른쪽 작은 글씨 (없으면 D-day)
  tone?: SectionTone;
}) {
  const t = TONES[tone];
  const badgeLabel = badge ?? (item.cancelled ? "대회취소" : item.status);
  const side = sideLabel ?? item.sideLabel ?? item.dday;
  const location = [item.region, item.venue].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/marathon/${item.slug}`}
      className={cn(
        "group flex min-h-20 min-w-0 items-center gap-4 px-4 py-3.5 transition-colors sm:px-5",
        t.rowHover,
      )}
    >
      {/* 날짜 */}
      <time dateTime={item.startDate} className="w-[74px] shrink-0 border-r pr-4 text-center">
        <span className={cn("block paperlogy-semibold text-lg tabular-nums", t.text)}>
          {item.startDate.slice(5).replace("-", ".")}
        </span>
        <span className="block nanum-regular text-[11px] text-muted-foreground">
          {item.weekday}요일
        </span>
      </time>

      {/* 대회 정보 */}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          {badgeLabel && <StatusBadge label={badgeLabel} />}
          {item.type === "트레일러닝" && <TrailBadge />}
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
        <p className="mt-1 flex min-w-0 items-center nanum-regular text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-rose-500" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </span>
        </p>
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
export function MarathonRowList({
  count,
  extra,
  children,
  ordered = false,
}: {
  count: number;
  extra?: React.ReactNode; // 홀수일 때 빈칸에 넣을 <li> (없으면 빈 칸)
  children: React.ReactNode;
  ordered?: boolean; // 날짜순 목록이면 <ol>
}) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className="grid gap-px bg-border md:grid-cols-2">
      {children}
      {count % 2 === 1 &&
        (extra ?? <li aria-hidden="true" className="hidden bg-background md:block" />)}
    </List>
  );
}

export function TrailBadge() {
  return (
    <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 nanum-bold text-[11px] text-emerald-600 dark:text-emerald-400">
      트레일
    </span>
  );
}
