import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { MarathonListData } from "@/lib/marathons";
import { cn } from "@/lib/utils";
import { getBadgeColor } from "@/components/marathon/marathon-status-badge";
import { MainListItem, MainRowList } from "@/components/main/main-list-item";
import { TONES, type SectionTone } from "@/components/marathon/marathon-tones";

// 접수중 · 접수 예정 섹션이 함께 쓰는 공통 틀입니다.
// 디자인은 여기 한 곳만 고치면 두 섹션에 같이 반영돼요.

export type RegistrationListItem = {
  item: MarathonListData; // 서버에서 toListData()로 만든 값
  sideLabel: string; // 오른쪽 작은 글씨 ("마감 D-3", "접수 D-5" 등)
  openingLabel?: string; // 종목 대신 보여줄 접수 시작 날짜 (접수예정 섹션)
  badge?: string; // 대회마다 배지를 다르게 할 때 (없으면 섹션 badge 사용)
};



// 대회 수가 홀수일 때 2열 목록의 빈칸을 채우는 런조아 배너
export type RegistrationListPromo = {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  external?: boolean; // 외부 사이트면 새 창으로 열기
};

type Props = {
  id: string; // 섹션 제목 id (aria-labelledby용)
  eyebrow: string; // 제목 위 배지 ("접수중", "12월" 등)
  title: React.ReactNode; // h2 내용
  today: string; // "2026-12-02"
  statusText: string; // "기준 접수 중"
  total: number;
  viewAllHref?: string; // 없으면 "전체보기" 링크를 숨겨요
  viewAllLabel: string; // 화면에 안 보이는 링크 설명 ("접수 중 대회")
  badge: string; // "접수중"
  items: RegistrationListItem[];
  promo?: RegistrationListPromo;
  tone?: SectionTone; // 섹션 색 (기본: 브랜드 빨강)
  secondary?: RegistrationTableData; // 첫 번째 표 아래에 같은 디자인으로 하나 더 (없거나 비면 안 보여요)
};

// 표 하나에 필요한 값 (제목 줄 + 대회 목록)
export type RegistrationTableData = {
  statusText: string;
  total: number;
  viewAllHref?: string;
  viewAllLabel: string;
  badge: string;
  items: RegistrationListItem[];
  promo?: RegistrationListPromo;
};

export function MainRegistrationList({
  id,
  eyebrow,
  title,
  today,
  statusText,
  total,
  viewAllHref,
  viewAllLabel,
  badge,
  items,
  promo,
  tone = "brand",
  secondary,
}: Props) {
  const t = TONES[tone];
  if (items.length === 0 && !secondary?.items.length) return null;

  return (
    <section
      aria-labelledby={id}
      className={cn("bg-linear-to-b to-background", t.section)}
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          {/* 목록의 대회명 앞 배지와 같은 디자인 */}
          <Badge className={cn("nanum-bold", getBadgeColor(eyebrow))}>
            {eyebrow}
          </Badge>
          <h2
            id={id}
            className="mt-2 break-keep paperlogy-semibold text-balance text-3xl leading-[1.15] tracking-tight sm:text-5xl"
          >
            {title}
          </h2>
        </div>

        <RegistrationTable
          className="mt-10 sm:mt-12"
          today={today}
          statusText={statusText}
          total={total}
          viewAllHref={viewAllHref}
          viewAllLabel={viewAllLabel}
          badge={badge}
          items={items}
          promo={promo}
          tone={tone}
        />

        {/* 두 번째 표 (예: 접수중 아래 "추가 접수") — 대회가 없으면 안 보여요 */}
        {secondary && secondary.items.length > 0 && (
          <RegistrationTable
            className="mt-6"
            today={today}
            {...secondary}
            tone={tone}
          />
        )}
      </div>
    </section>
  );
}

/** 표 하나: 제목 줄(날짜 · 개수 · 전체보기) + 2열 대회 목록 */
function RegistrationTable({
  className,
  today,
  statusText,
  total,
  viewAllHref,
  viewAllLabel,
  badge,
  items,
  promo,
  tone,
}: RegistrationTableData & { className?: string; today: string; tone: SectionTone }) {
  const t = TONES[tone];
  if (items.length === 0) return null;

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-background", className)}>
      <div
        className={cn(
          "flex items-center gap-2 border-b px-5 py-3 nanum-regular text-xs text-muted-foreground sm:px-6",
          t.bar,
        )}
      >
        <CalendarCheck className={cn("size-4", t.text)} aria-hidden="true" />
        <p className="flex items-center gap-1">
          <time dateTime={today}>{today.replaceAll("-", ".")}</time>
          {statusText}
          <strong className={cn("nanum-bold", t.text)}>
            {total.toLocaleString("ko-KR")}개
          </strong>
        </p>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className={cn(
              "ml-auto inline-flex items-center gap-1 nanum-bold hover:underline",
              t.text,
            )}
          >
            {/* 화면에는 "전체보기"만, 검색엔진·화면낭독기에는 "OO 대회 전체보기"로 읽혀요 */}
            <span className="sr-only">{viewAllLabel} </span>
            전체보기
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* 대회 한 칸의 디자인은 main-list-item.tsx에서 고쳐요 */}
      <MainRowList
        count={items.length}
        extra={
          promo && (
            // 홀수일 때만: 2열(md 이상)에서 생기는 빈칸에 배너. 모바일(1열)에서는 숨김
            <li className="hidden min-w-0 bg-background md:block">
              <PromoCell promo={promo} tone={tone} />
            </li>
          )
        }
      >
        {items.map(({ item, sideLabel, openingLabel, badge: itemBadge }) => (
          <li key={item.slug} className="min-w-0 bg-background">
            <MainListItem
              item={item}
              badge={itemBadge ?? badge}
              sideLabel={sideLabel}
              openingLabel={openingLabel}
              tone={tone}
            />
          </li>
        ))}
      </MainRowList>
    </div>
  );
}

export function PromoCell({
  promo,
  tone,
}: {
  promo: RegistrationListPromo;
  tone: SectionTone;
}) {
  const t = TONES[tone];
  const className = cn(
    "group flex h-full min-h-20 items-center gap-4 px-4 py-3.5 transition-colors sm:px-5",
    t.promo,
  );
  const content = (
    <>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full bg-background",
          t.text,
        )}
      >
        {promo.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate paperlogy-semibold text-base text-foreground",
            t.titleHover,
          )}
        >
          {promo.title}
        </span>
        <span className="mt-0.5 block truncate nanum-regular text-xs text-muted-foreground">
          {promo.description}
        </span>
      </span>
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors",
          t.arrow,
        )}
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </span>
    </>
  );

  if (promo.external) {
    return (
      <a
        href={promo.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${promo.title} (새 창)`}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={promo.href} className={className}>
      {content}
    </Link>
  );
}

/** 인스타그램 아이콘 (public/svg/instagram.svg를 브랜드 색으로) */
export function InstagramIcon({ className = "bg-brand" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-5", className)}
      style={{
        mask: "url('/svg/instagram.svg') center / contain no-repeat",
        WebkitMask: "url('/svg/instagram.svg') center / contain no-repeat",
      }}
    />
  );
}
