import Link from "next/link";
import { ArrowRight, CalendarDays, Flame, MapPin, Smartphone, Sparkles } from "lucide-react";

import { MainListItem } from "@/components/main/main-list-item";
import {
  InstagramIcon,
  PromoCell,
  type RegistrationListPromo,
} from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL, APP_TOSS_URL } from "@/lib/constants";
import type { MarathonListData } from "@/lib/marathons";
import type { MarathonDetailData } from "@/lib/pages";
import { formatMarathonDate } from "@/lib/marathons";
import { cn } from "@/lib/utils";

// 대회 상세 — 지도 아래 "다른 대회" 2칸
// 왼쪽: 같은 지역에서 곧 열리는 대회 / 오른쪽: 같은 달에 열리는 다른 대회
// 같은 대회의 다음 회차가 있으면 위에 한 줄 배너로 보여줘요.
// 대회가 5개보다 적어서 두 칸 높이가 달라지면, 빈 줄을 메인처럼 런조아 배너로 채워요. (PC 2열에서만)

const ROWS = 5; // 한 칸에 보여주는 대회 수 (lib/pages.ts의 RELATED_MAX와 같아요)

// 빈 줄에 넣는 배너 (위에서부터 순서대로, 오른쪽 칸은 3번째부터 써서 두 칸이 겹치지 않게)
const PROMOS: RegistrationListPromo[] = [
  {
    href: APP_INSTAGRAM_URL,
    external: true,
    title: "새로운 대회 소식, 인스타그램에서 만나요",
    description: "@runzoa_official 팔로우하고 접수 소식 받기",
    icon: <InstagramIcon />,
  },
  {
    href: "/marathon/open",
    title: "지금 접수 중인 대회 보기",
    description: "마감이 가까운 대회부터 한눈에 확인하세요",
    icon: <Flame className="size-5" aria-hidden="true" />,
  },
  {
    href: APP_TOSS_URL,
    external: true,
    title: "이제 토스 앱에서도 런조아를 만나보세요",
    description: "앱 설치 없이 토스에서 접수 일정 확인하기",
    icon: <Smartphone className="size-5" aria-hidden="true" />,
  },
  {
    href: "/marathon",
    title: "전국 마라톤 대회 일정 보기",
    description: "곧 열리는 대회를 월별로 확인하세요",
    icon: <CalendarDays className="size-5" aria-hidden="true" />,
  },
];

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
            promoOffset={0}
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
            promoOffset={2}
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
  promoOffset,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  items: MarathonListData[];
  moreHref: string;
  moreLabel: string;
  moreSrLabel?: string; // 검색엔진·화면낭독기용 링크 설명
  promoOffset: number; // PROMOS에서 몇 번째 배너부터 쓸지
}) {
  const promos = Array.from(
    { length: Math.max(0, ROWS - items.length) },
    (_, i) => PROMOS[(promoOffset + i) % PROMOS.length],
  );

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
        {items.map((item, index) => (
          <li
            key={item.slug}
            // 모바일: 뒤에 숨겨진 배너 줄이 있어도 마지막 대회 아래 선이 두 번 생기지 않게
            className={cn(
              "min-w-0",
              index === items.length - 1 && promos.length > 0 && "max-lg:border-b-0",
            )}
          >
            <MainListItem item={item} />
          </li>
        ))}
        {/* 빈 줄 채우기: 2열(lg)에서만. 모바일은 한 줄씩이라 빈칸이 안 생겨요 */}
        {promos.map((promo) => (
          <li key={promo.href} className="hidden min-w-0 lg:block">
            <PromoCell promo={promo} tone="brand" />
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
