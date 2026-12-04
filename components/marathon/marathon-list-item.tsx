import Link from "next/link";
import { cn } from "@/lib/utils";
import type { MarathonListData } from "@/lib/marathons";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/marathon/marathon-status-badge";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";
import {
  ArrowRight,
  MapPin,
  Tag,
  Users,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

// 대회 한 칸 (마라톤 페이지 · 월별 · 검색)
// 날짜 │ 종류·접수 상태 배지, 대회명, 장소·참가비·종목·규모 (예전 runzoa.com 디자인) │ D-day + 화살표
// 메인 섹션의 목록은 components/main/main-list-item.tsx에 따로 있어요.
// <li> 안에 넣고, 목록은 <MarathonRowList>로 감싸세요.
// 데이터는 서버에서 toListData()로 만들어서 넘겨요. (브라우저 컴포넌트에서도 사용 가능)

export function MarathonListItem({
  item,
  tone = "brand",
  hasAction = false,
}: {
  item: MarathonListData;
  tone?: SectionTone;
  hasAction?: boolean; // D-day 왼쪽에 톡캘린더 버튼 자리를 비워둬요
}) {
  const t = TONES[tone];
  const statusLabel = item.cancelled ? "대회취소" : item.status;
  const side = item.sideLabel ?? item.dday;

  return (
    <Link
      href={`/marathon/${item.slug}`}
      className={cn(
        "group flex min-w-0 items-center gap-4 px-4 py-4 transition-colors sm:px-5 sm:py-5",
        t.rowHover,
      )}
    >
      {/* 날짜 */}
      <time
        dateTime={item.startDate}
        className="flex w-18.5 shrink-0 flex-col justify-center self-stretch border-r pr-4 text-center"
      >
        <span className={cn("paperlogy-semibold text-lg tabular-nums", t.text)}>
          {item.startDate.slice(5).replace("-", ".")}
        </span>
        <span className="nanum-regular text-[11px] text-muted-foreground">
          {item.weekday}요일
        </span>
      </time>

      {/* 대회 정보 */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-1.5">
          <Badge
            variant="outline"
            className="border-brand/40 nanum-bold text-brand"
          >
            {item.type}
          </Badge>
          {statusLabel && <StatusBadge label={statusLabel} />}
          {/* 모바일은 오른쪽 칸이 없어서 D-day를 여기에 보여줘요 */}
          {side && (
            <span
              className={cn(
                "ml-auto whitespace-nowrap nanum-bold text-[11px] sm:hidden",
                t.text,
              )}
            >
              {side}
            </span>
          )}
        </div>
        <h3
          className={cn(
            "truncate paperlogy-semibold text-lg transition-colors sm:text-xl",
            t.titleHover,
            item.cancelled && "text-muted-foreground line-through",
          )}
        >
          {item.name}
        </h3>
        <div
          className={cn(
            "mt-1 flex flex-wrap gap-x-5 gap-y-1.5 nanum-regular text-sm text-muted-foreground",
            hasAction && "pr-12 sm:pr-0",
          )}
        >
          <Info icon={MapPin} iconClass="text-pink-500">
            {[item.region, item.venue].filter(Boolean).join(" · ")}
          </Info>
          <Info icon={WalletCards} iconClass="text-emerald-500">
            {item.priceLabel}
          </Info>
          {item.distances.length > 0 && (
            <Info icon={Tag} iconClass="text-violet-500">
              {item.distances.join(" / ")}
            </Info>
          )}
          {item.scale ? (
            <Info icon={Users} iconClass="text-amber-500">
              약 {item.scale.toLocaleString("ko-KR")}명
            </Info>
          ) : null}
        </div>
      </div>

      {/* D-day · 화살표 */}
      <div
        className={cn(
          "hidden w-16 shrink-0 flex-col items-center gap-1.5 sm:flex",
          // 톡캘린더 버튼 자리 (간격은 marathon-explorer.tsx의 --calendar-gap에서 조절)
          hasAction && "sm:ml-[calc(12px+var(--calendar-gap))]",
        )}
      >
        {side && (
          <span
            className={cn("whitespace-nowrap nanum-bold text-[11px]", t.text)}
          >
            {side}
          </span>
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

function Info({
  icon: Icon,
  iconClass,
  children,
}: {
  icon: LucideIcon;
  iconClass: string;
  children: React.ReactNode;
}) {
  return (
    <p className="flex min-w-0 items-center gap-1.5">
      <Icon className={cn("size-3.5 shrink-0", iconClass)} aria-hidden="true" />
      <span className="truncate">{children}</span>
    </p>
  );
}

/** 1열 목록 틀 (날짜순이라 <ol>) */
export function MarathonRowList({ children }: { children: React.ReactNode }) {
  return <ol className="divide-y">{children}</ol>;
}
