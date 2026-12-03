"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { AdminList } from "@/components/admin/admin-list";
import { StatusBadge } from "@/components/marathon/marathon-status-badge";
import { formatKoreanDate } from "@/components/member/member-panel";

// 대회 목록 (/admin/marathons): 접수 상태 확인 (대회 정보는 data/marathons_연도.json에서 고쳐요)

export function AdminMarathons() {
  return (
    <AdminList
      list="marathons"
      title="대회 목록"
      description="사이트에 나오는 대회와 접수 상태예요. 누르면 새 창에서 상세 페이지가 열려요."
      searchPlaceholder="대회명, 지역, 장소, 종목"
      emptyText="해당하는 대회가 없어요."
      renderItem={(marathon) => (
        <li key={marathon.slug}>
          <Link
            href={`/marathon/${marathon.slug}`}
            target="_blank"
            prefetch={false}
            className="group flex items-center gap-3 rounded-lg py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
                <StatusBadge label={marathon.status} />
                {marathon.type}
                <span aria-hidden="true">·</span>
                {formatKoreanDate(marathon.date)}
              </span>
              <span className="mt-2 block truncate nanum-bold text-[15px] group-hover:text-brand">
                {marathon.name}
              </span>
              <span className="mt-1 block truncate nanum-regular text-sm text-muted-foreground">
                {marathon.place}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>
      )}
    />
  );
}
