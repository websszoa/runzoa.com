"use client";

import { ChevronDown } from "lucide-react";

import { cancelSubscriber, deleteSubscriber } from "@/app/admin/actions";
import { AdminConfirm } from "@/components/dialog/dialog-admin-confirm";
import { AdminList } from "@/components/admin/admin-list";
import { formatKoreanDate } from "@/components/member/member-panel";
import { Badge } from "@/components/ui/badge";
import type { AdminSubscriber } from "@/lib/admin";
import { cn } from "@/lib/utils";

// 뉴스레터 구독자 관리 (/admin/newsletter)
// 취소한 사람을 관리자가 다시 "구독중"으로 바꿀 수는 없어요. 본인이 다시 동의해야 해요. (정보통신망법)

export function AdminNewsletter() {
  return (
    <AdminList
      list="newsletter"
      title="뉴스레터"
      description="구독자를 누르면 구독 정보를 확인하고 구독을 취소할 수 있어요."
      searchPlaceholder="이메일, 받고 싶은 정보"
      emptyText="해당하는 구독자가 없어요."
      renderItem={(subscriber, refresh) => (
        <SubscriberRow key={subscriber.id} subscriber={subscriber} onChanged={refresh} />
      )}
    />
  );
}

function SubscriberRow({
  subscriber,
  onChanged,
}: {
  subscriber: AdminSubscriber;
  onChanged: () => void;
}) {
  const rows = [
    ["나이대", subscriber.age],
    ["알게 된 경로", subscriber.channel],
    ["받고 싶은 정보", subscriber.preference],
    ["구독 위치", subscriber.source],
    ["광고성 정보", subscriber.agreeAds ? "동의" : "미동의"],
    ["첫 구독일", formatKoreanDate(subscriber.createdAt)],
    ...(subscriber.cancelledAt ? [["구독 취소일", formatKoreanDate(subscriber.cancelledAt)]] : []),
  ];

  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
              <SubscriberStatusBadge status={subscriber.status} />
              {!subscriber.agreeAds && (
                <Badge variant="outline" className="nanum-regular">
                  광고 미동의
                </Badge>
              )}
              {formatKoreanDate(subscriber.createdAt)}
            </span>
            <span className="mt-2 block truncate nanum-bold text-[15px] group-hover:text-brand">
              {subscriber.email}
            </span>
          </span>
          <ChevronDown
            className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="pb-6">
          <dl className="space-y-2 rounded-lg bg-muted/50 p-4 nanum-regular text-sm leading-6">
            {rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="wrap-anywhere">{value ?? "-"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex justify-end gap-2">
            {subscriber.status === "구독중" && (
              <AdminConfirm
                label="구독 취소"
                title="이 구독을 취소할까요?"
                description="본인이 요청했을 때만 취소해 주세요. 처리 결과가 메일로 가고, 다시 구독하려면 본인이 직접 신청해야 해요."
                target={subscriber.email}
                action={() => cancelSubscriber(subscriber.id)}
                onDone={onChanged}
              />
            )}
            <AdminConfirm
              label="삭제"
              title="구독자를 삭제할까요?"
              description="구독과 수신거부 기록이 모두 지워지고 되돌릴 수 없어요. 본인이 정보 삭제를 요청했을 때 써 주세요."
              target={subscriber.email}
              destructive
              action={() => deleteSubscriber(subscriber.id)}
              onDone={onChanged}
            />
          </div>
        </div>
      </details>
    </li>
  );
}

export function SubscriberStatusBadge({ status }: { status: AdminSubscriber["status"] }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "nanum-regular",
        status === "구독중"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </Badge>
  );
}
