"use client";

import Link from "next/link";

import { AdminList } from "@/components/admin/admin-list";
import { useAdmin } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/marathon/marathon-status-badge";
import { formatKoreanDate } from "@/components/member/member-panel";

// 토스 알림 (/admin/alerts): 토스 미니앱에서 접수 알림을 신청한 사람 수와 발송 수 (보기만 해요)
// 이름·연락처는 저장하지 않아서 누가 신청했는지는 알 수 없어요.

const format = (count: number) => count.toLocaleString("ko-KR");

export function AdminAlerts() {
  const { people, requests, sent } = useAdmin().data.alertTotals;

  return (
    <AdminList
      list="alerts"
      title="토스 알림"
      description={`지금 ${format(people)}명이 접수 알림 ${format(requests)}건을 신청했어요. 취소하거나 접수 시작일이 지난 신청은 빠져요.`}
      searchPlaceholder="대회명"
      emptyText="해당하는 알림 신청이 없어요."
      filterAside={
        sent !== null && (
          // 필터 버튼(선택 안 된 상태)과 같은 모양이에요. 누를 수는 없어요.
          <p className="inline-flex h-9 items-center rounded-full border px-3.5 nanum-regular text-sm text-muted-foreground">
            총 누적 발송 {format(sent)}
          </p>
        )
      }
      renderItem={(alert) => (
        <li key={alert.slug} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
          <div className="min-w-0 flex-1 basis-60">
            <p className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
              {alert.status ? <StatusBadge label={alert.status} /> : "대회 정보 없음"}
              {alert.openDate ? `${formatKoreanDate(alert.openDate)} 접수 시작` : "접수일 미정"}
            </p>
            <p className="mt-2 truncate nanum-bold text-[15px]">
              {alert.status ? (
                <Link
                  href={`/marathon/${alert.slug}`}
                  target="_blank"
                  prefetch={false}
                  className="hover:text-brand"
                >
                  {alert.name}
                </Link>
              ) : (
                alert.name
              )}
            </p>
          </div>
          <dl className="flex gap-6 nanum-regular text-xs text-muted-foreground">
            <Count label="신청" value={alert.subscribers} />
            <Count label="전날 발송" value={alert.tomorrowSent} />
            <Count label="당일 발송" value={alert.todaySent} />
          </dl>
        </li>
      )}
    />
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="mt-1 nanum-bold text-[15px] text-foreground tabular-nums">
        {format(value)}명
      </dd>
    </div>
  );
}
