import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Sparkles } from "lucide-react";

import { MarathonListItem } from "@/components/marathon/marathon-list-item";
import type { MarathonListData } from "@/lib/marathons";
import type { MarathonDetailData } from "@/lib/marathon-pages";
import { formatMarathonDate } from "@/lib/marathons";

// 대회 상세 — 지도 아래 "다른 대회" 2칸
// 왼쪽: 같은 지역에서 곧 열리는 대회 / 오른쪽: 같은 달에 열리는 다른 대회
// 같은 대회의 다음 회차가 있으면 위에 한 줄 배너로 보여줘요.

export function DetailRelated({ related }: { related: MarathonDetailData["related"] }) {
  const { region, month, nextEdition } = related;
  if (region.items.length === 0 && month.items.length === 0 && !nextEdition) return null;

  return (
    <div className="space-y-4">
      {/* 다음 회차 배너 */}
      {nextEdition && (
        <Link
          href={`/marathon/${nextEdition.slug}`}
          className="group flex items-center gap-3 rounded-2xl border border-brand/30 bg-brand/5 px-5 py-4 transition-colors hover:bg-brand/10 sm:px-6"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block nanum-regular text-xs text-muted-foreground">다음 대회 일정</span>
            <span className="block truncate paperlogy-semibold text-base group-hover:text-brand">
              {nextEdition.name}
              <span className="ml-2 nanum-regular text-sm text-muted-foreground">
                {formatMarathonDate(nextEdition.startDate)}
              </span>
            </span>
          </span>
          <ArrowRight
            className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {region.items.length > 0 && (
          <RelatedBox
            id="detail-related-region"
            icon={<MapPin className="size-4 text-brand" aria-hidden="true" />}
            title={region.title}
            items={region.items}
            moreHref="/marathon"
            moreLabel="전체 대회 일정"
          />
        )}
        {month.items.length > 0 && (
          <RelatedBox
            id="detail-related-month"
            icon={<CalendarDays className="size-4 text-brand" aria-hidden="true" />}
            title={month.title}
            items={month.items}
            moreHref={`/marathon/month/${month.monthKey}`}
            moreLabel={`${Number(month.monthKey.slice(5))}월 대회 전체보기`}
            moreSrLabel={`${month.monthLabel} 마라톤 대회 전체보기`}
          />
        )}
      </div>
    </div>
  );
}

function RelatedBox({
  id,
  icon,
  title,
  items,
  moreHref,
  moreLabel,
  moreSrLabel,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  items: MarathonListData[];
  moreHref: string;
  moreLabel: string;
  moreSrLabel?: string; // 검색엔진·화면낭독기용 링크 설명
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col overflow-hidden rounded-2xl border bg-card">
      {/* 제목 줄 (메인 섹션 목록과 같은 모양) */}
      <div className="flex items-center gap-2 border-b bg-brand/5 px-5 py-3 sm:px-6">
        {icon}
        <h2 id={id} className="paperlogy-semibold text-base">
          {title}
        </h2>
      </div>

      <ol className="flex-1 divide-y">
        {items.map((item) => (
          <li key={item.slug} className="min-w-0">
            <MarathonListItem item={item} />
          </li>
        ))}
      </ol>

      <Link
        href={moreHref}
        className="flex items-center justify-end gap-1 border-t px-5 py-3 nanum-bold text-xs text-brand hover:underline sm:px-6"
      >
        {moreSrLabel ? (
          <>
            <span aria-hidden="true">{moreLabel}</span>
            <span className="sr-only">{moreSrLabel}</span>
          </>
        ) : (
          moreLabel
        )}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
