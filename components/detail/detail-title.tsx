import { CalendarDays, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getBadgeColor } from "@/components/marathon/marathon-status-badge";
import { formatMarathonDate, getRegionLabel, isPlannedMarathon } from "@/lib/marathons";
import type { MarathonDetailData } from "@/lib/pages";
import { cn } from "@/lib/utils";

// 대회 상세 — 제목 영역 (runzoa.com과 같은 디자인)

export function DetailTitle({ data }: { data: MarathonDetailData }) {
  const { marathon, status, additionalStatus } = data;
  const location = [getRegionLabel(marathon), marathon.location.venue]
    .filter(Boolean)
    .join(" · ");

  // 대회예정(개최일 미확정)이면 "대회예정", 추가 접수가 진행 중이거나 예정이면 그걸 먼저 보여줘요.
  const planned = isPlannedMarathon(marathon);
  const statusLabel = planned
    ? "대회예정"
    : additionalStatus === "접수중"
      ? "추가 접수중"
      : additionalStatus === "접수예정"
        ? "추가 접수 예정"
        : status;

  return (
    <section className="relative overflow-hidden border-b bg-[linear-gradient(135deg,#fff7f6_0%,#ffffff_48%,#fff4e8_100%)] dark:bg-none">
      <div
        aria-hidden="true"
        className="absolute -top-28 right-[4%] size-80 rounded-full bg-brand/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-44 left-[18%] size-72 rounded-full bg-orange-300/20 blur-3xl dark:bg-orange-500/10"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {marathon.info.type && (
            <Badge
              variant="outline"
              className="border-brand/40 bg-background/80 nanum-bold text-brand"
            >
              {marathon.info.type}
            </Badge>
          )}
          <Badge className={cn("nanum-bold", getBadgeColor(planned ? "대회예정" : (additionalStatus ?? status)))}>
            {statusLabel}
          </Badge>
        </div>

        <h1 className="break-keep paperlogy-semibold text-balance text-3xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
          {marathon.name}
        </h1>

        {marathon.description && (
          <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:mt-4 sm:text-[15px]">
            {marathon.description}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2 nanum-regular text-sm text-muted-foreground sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3 sm:gap-x-7">
          <span className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-blue-600" />
            <time dateTime={marathon.event.startDate}>
              {formatMarathonDate(marathon.event.startDate)}
            </time>
          </span>
          {location && (
            <span className="flex min-w-0 items-center gap-2">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-pink-500" />
              <span className="truncate">{location}</span>
            </span>
          )}
          {marathon.info.scale ? (
            <span className="flex items-center gap-2">
              <Users aria-hidden="true" className="size-4 shrink-0 text-amber-500" />약{" "}
              {marathon.info.scale.toLocaleString("ko-KR")}명
            </span>
          ) : null}
        </div>
      </div>

      {/* 아래쪽을 달리는 러너 (장식) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 overflow-hidden"
      >
        <div className="detail-title-track absolute inset-x-0 bottom-1.5 h-px opacity-45" />
        <div className="detail-title-runner detail-title-runner--one absolute bottom-0.5 left-0">
          <span className="detail-title-runner-icon block text-xl leading-none drop-shadow-sm">
            🏃🏻‍♂️
          </span>
        </div>
        <div className="detail-title-runner detail-title-runner--two absolute bottom-0 left-0">
          <span className="detail-title-runner-icon detail-title-runner-icon--two block text-lg leading-none drop-shadow-sm">
            🏃🏽‍♀️
          </span>
        </div>
        <div className="detail-title-runner detail-title-runner--three absolute bottom-1 left-0">
          <span className="detail-title-runner-icon detail-title-runner-icon--three block text-[22px] leading-none drop-shadow-sm">
            🏃🏿
          </span>
        </div>
      </div>
    </section>
  );
}
