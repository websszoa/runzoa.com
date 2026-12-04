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
}: {
  item: MarathonListData;
  tone?: SectionTone;
}) {
  const t = TONES[tone];
  const statusLabel = item.cancelled ? "대회취소" : item.status;
  const side = item.sideLabel ?? item.dday;

  return (
    <Link
      href={`/marathon/${item.slug}`}
      className={cn(
        "group flex min-w-0 items-center gap-2.5 px-3 py-4 transition-colors sm:gap-4 sm:px-5 sm:py-5",
        t.rowHover,
      )}
    >
      {/* 날짜 (모바일에서는 제목이 덜 잘리게 좁게) */}
      <time
        dateTime={item.startDate}
        className="flex w-[54px] shrink-0 flex-col justify-center self-stretch border-r pr-1.5 text-center sm:w-18.5 sm:pr-4"
      >
        <span className={cn("paperlogy-semibold text-base tabular-nums sm:text-lg", t.text)}>
          {item.startDate.slice(5).replace("-", ".")}
        </span>
        <span className="nanum-regular text-[11px] text-muted-foreground">
          {item.weekday}요일
        </span>
      </time>

      {/* 대회 정보 */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <Badge
            variant="outline"
            className="border-brand/40 nanum-bold text-brand"
          >
            {item.type}
          </Badge>
          {statusLabel && <StatusBadge label={statusLabel} />}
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
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1.5 nanum-regular text-sm text-muted-foreground">
          <Info icon={MapPin} iconClass="text-pink-500">
            {[item.region, item.venue].filter(Boolean).join(" · ")}
          </Info>
          {/* 모바일에서는 지역만 보여줘요 (참가비·종목·규모는 sm부터) */}
          <Info icon={WalletCards} iconClass="text-emerald-500" className="max-sm:hidden">
            {item.priceLabel}
          </Info>
          {item.distances.length > 0 && (
            <Info icon={Tag} iconClass="text-violet-500" className="max-sm:hidden">
              {item.distances.join(" / ")}
            </Info>
          )}
          {item.scale ? (
            <Info icon={Users} iconClass="text-amber-500" className="max-sm:hidden">
              약 {item.scale.toLocaleString("ko-KR")}명
            </Info>
          ) : null}
        </div>
      </div>

      {/* D-day · 화살표 (모바일에서는 안 보여요) */}
      <div className="hidden w-16 shrink-0 flex-col items-center gap-1.5 sm:flex">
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
  className,
  children,
}: {
  icon: LucideIcon;
  iconClass: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p className={cn("flex min-w-0 items-center gap-1.5", className)}>
      <Icon className={cn("size-3.5 shrink-0", iconClass)} aria-hidden="true" />
      <span className="truncate">{children}</span>
    </p>
  );
}

/** 1열 목록 틀 (날짜순이라 <ol>) */
export function MarathonRowList({ children }: { children: React.ReactNode }) {
  return <ol className="divide-y">{children}</ol>;
}
