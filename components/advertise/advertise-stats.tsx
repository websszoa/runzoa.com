import { cacheLife } from "next/cache";

import { ADVERTISE_EVENTS } from "@/components/advertise/advertise-cases";
import { AdvertiseSectionTitle } from "@/components/advertise/advertise-section-title";
import { getKoreanToday, getRunningMarathons } from "@/lib/marathons";
import { getTotalAlertsSent } from "@/lib/toss/registration-alerts";
import { createAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";

// 광고 안내(/advertise) 다섯 번째 섹션: 숫자로 보는 런조아의 지금
// - 뉴스레터 구독자·토스 알림 누적 발송 수는 Supabase에서 세어 와요. (한 시간마다 갱신)
//   토스 알림은 sql/supabase-toss-alert-stats.sql을 실행한 뒤부터 쌓여요. 그 전에 보낸 수는
//   TOSS_ALERTS_SENT_BEFORE에 더해 주세요. 합계가 0이면 카드가 안 보여요.
// - 등록된 대회는 대회 데이터, 참가권 이벤트는 "함께한 대회" 목록 개수예요.
// - 인스타그램 팔로워는 자동으로 가져올 수 없어서 INSTAGRAM_FOLLOWERS에 직접 적어요. (null이면 안 보여요)

const INSTAGRAM_FOLLOWERS: number | null = null;
const TOSS_ALERTS_SENT_BEFORE = 0; // 통계를 쌓기 전에 보낸 토스 알림 수 (앱인토스 콘솔에서 확인)

type Stat = { label: string; value: number; unit: string; note: string };

async function getLiveCounts() {
  "use cache";
  cacheLife("hours");

  const today = getKoreanToday(Date.now());
  try {
    const supabase = createAdminClient();
    const [newsletter, tossSent] = await Promise.all([
      supabase
        .from("newsletters")
        .select("id", { count: "exact", head: true })
        .eq("status", "구독중"),
      getTotalAlertsSent(),
    ]);
    return {
      today,
      newsletter: newsletter.error ? null : newsletter.count,
      tossAlerts: (tossSent ?? 0) + TOSS_ALERTS_SENT_BEFORE,
    };
  } catch {
    // 키가 없거나 연결이 안 되면 그 숫자만 빼고 보여줘요.
    return { today, newsletter: null, tossAlerts: TOSS_ALERTS_SENT_BEFORE };
  }
}

export async function AdvertiseStats() {
  const { today, newsletter, tossAlerts } = await getLiveCounts();

  const stats: Stat[] = [
    ...(newsletter !== null
      ? [{ label: "뉴스레터 구독자", value: newsletter, unit: "명", note: "매주 월요일 메일을 받는 러너" }]
      : []),
    ...(INSTAGRAM_FOLLOWERS !== null
      ? [{ label: "인스타그램 팔로워", value: INSTAGRAM_FOLLOWERS, unit: "명", note: "@runzoa_official" }]
      : []),
    ...(tossAlerts > 0
      ? [{ label: "토스 알림 발송", value: tossAlerts, unit: "건", note: "지금까지 보낸 접수 알림 (누적)" }]
      : []),
    { label: "등록된 대회", value: getRunningMarathons().length, unit: "개", note: "마라톤·트레일러닝" },
    { label: "참가권 이벤트", value: ADVERTISE_EVENTS.length, unit: "회", note: "인스타그램 댓글 이벤트" },
  ];

  return (
    <section
      id="now"
      aria-labelledby="advertise-stats-title"
      className="scroll-mt-4 bg-muted py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdvertiseSectionTitle
          id="advertise-stats-title"
          eyebrow="RUNZOA NOW"
          title={
            <>
              숫자로 보는 <span className="text-brand">런조아의 지금</span>
            </>
          }
          description={`${today.replaceAll("-", ".")} 기준이에요. 구독자와 알림 수는 매일 자동으로 갱신돼요.`}
        />

        <dl
          className={cn(
            "mt-12 grid grid-cols-2 gap-3 sm:gap-4",
            stats.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
          )}
        >
          {stats.map(({ label, value, unit, note }) => (
            <div
              key={label}
              className="flex flex-col rounded-3xl border bg-background p-5 odd:last:max-lg:col-span-2 sm:p-7"
            >
              <dt className="nanum-bold text-sm text-muted-foreground sm:text-[15px]">{label}</dt>
              <dd className="mt-3 flex items-baseline gap-1">
                <span className="paperlogy-semibold text-4xl tracking-tight text-brand sm:text-5xl">
                  {value.toLocaleString("ko-KR")}
                </span>
                <span className="nanum-bold text-lg">{unit}</span>
              </dd>
              <dd className="mt-2 break-keep nanum-regular text-xs text-muted-foreground sm:text-sm">
                {note}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
