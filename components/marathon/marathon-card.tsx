"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  LoaderCircle,
  MapPin,
  Tag,
  Users,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getBadgeColor, getStatusLabel } from "@/components/marathon/marathon-status-badge";
import { DEFAULT_COVER_URL, getMarathonCoverUrl } from "@/lib/constants";
import type { MarathonListData } from "@/lib/marathons";
import { cn } from "@/lib/utils";

// 대회 카드 (카드 보기) — runzoa.com 카드와 같은 디자인
// 포스터 썸네일 + 일정·접수·장소·종목·가격·규모 6줄. <li> 안에 넣어서 사용하세요.

export function MarathonCard({
  item,
  showOpeningDday = false,
}: {
  item: MarathonListData;
  showOpeningDday?: boolean; // 접수예정 배지 옆에 접수 시작 D-day (파란 테두리) — 대회일정 /marathon만
}) {
  const [src, setSrc] = useState(() => getMarathonCoverUrl(item.slug));
  const [imageLoading, setImageLoading] = useState(true);
  const href = `/marathon/${item.slug}`;
  const statusLabel = getStatusLabel(item);
  const place = [item.region, item.venue].filter(Boolean).join(", ");

  return (
    <article className="group h-full min-w-0 rounded-2xl border bg-card transition-shadow hover:border-brand hover:shadow-lg">
      <div className="min-w-0 p-5 sm:p-6">
        <h3 className="truncate whitespace-nowrap paperlogy-semibold text-xl leading-snug sm:text-2xl">
          <Link
            href={href}
            title={item.name}
            className={cn("hover:text-brand", item.cancelled && "text-muted-foreground line-through")}
          >
            {item.name}
          </Link>
        </h3>

        <div className="mt-1 mb-2 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="border-brand/50 nanum-bold text-brand">
            {item.type}
          </Badge>
          {item.dday && (
            <Badge className="bg-brand nanum-bold tabular-nums text-brand-foreground">
              {item.dday}
            </Badge>
          )}
          {statusLabel && (
            <Badge className={cn("nanum-bold", getBadgeColor(statusLabel))}>{statusLabel}</Badge>
          )}
          {showOpeningDday && item.openingDday && (
            <Badge variant="outline" className="border-blue-500/50 nanum-bold tabular-nums text-blue-500">
              <span className="sr-only">접수 시작 </span>
              {item.openingDday}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
          {/* 포스터 (마우스를 올리면 상세 페이지 바로가기 버튼) */}
          <div className="group/image relative aspect-3/4 overflow-hidden rounded bg-muted">
            <Image
              src={src}
              alt={`${item.name} 포스터`}
              fill
              unoptimized
              sizes="120px"
              className={cn(
                "object-cover transition-opacity",
                imageLoading ? "opacity-0" : "opacity-100",
              )}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setSrc(DEFAULT_COVER_URL); // 불러오지 못하면 기본 이미지
                setImageLoading(false);
              }}
            />
            {imageLoading && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
                <span className="sr-only">이미지 불러오는 중</span>
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-200 group-focus-within/image:opacity-100 group-hover/image:opacity-100 motion-reduce:transition-none">
              <Link
                href={href}
                aria-label={`${item.name} 상세페이지 바로가기`}
                className="flex size-9 translate-y-2 items-center justify-center rounded-full bg-white text-foreground shadow-lg transition-transform duration-200 group-focus-within/image:translate-y-0 group-hover/image:translate-y-0 hover:bg-white/90 motion-reduce:translate-y-0 motion-reduce:transition-none"
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          {/* 정보 6줄 */}
          <dl className="min-w-0 space-y-1">
            <InfoRow icon={CalendarDays} iconClassName="text-blue-600" label="일정">
              {item.eventDateLabel}
            </InfoRow>
            <InfoRow icon={CalendarCheck} iconClassName="text-violet-500" label="접수">
              {item.registrationStartLabel}
            </InfoRow>
            <InfoRow icon={MapPin} iconClassName="text-pink-500" label="장소">
              {place || "장소 확인"}
            </InfoRow>
            <InfoRow icon={Tag} iconClassName="text-violet-500" label="종목">
              {item.distances.join(" / ") || "종목 확인"}
            </InfoRow>
            <InfoRow icon={WalletCards} iconClassName="text-emerald-500" label="가격">
              {item.priceLabel}
            </InfoRow>
            <InfoRow icon={Users} iconClassName="text-amber-500" label="규모">
              {item.scale ? `약 ${item.scale.toLocaleString("ko-KR")}명` : "규모 확인"}
            </InfoRow>
          </dl>
        </div>
      </div>
    </article>
  );
}

function InfoRow({
  icon: Icon,
  iconClassName,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  iconClassName: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 nanum-regular text-sm text-muted-foreground">
      <Icon aria-hidden className={cn("size-4 shrink-0", iconClassName)} />
      <dt className="whitespace-nowrap">{label} :</dt>
      <dd
        title={typeof children === "string" ? children : undefined}
        className="min-w-0 truncate leading-6"
      >
        {children}
      </dd>
    </div>
  );
}
