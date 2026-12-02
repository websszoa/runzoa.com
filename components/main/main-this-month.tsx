import { cacheLife } from "next/cache";
import { CalendarRange } from "lucide-react";

import { MainRegistrationList } from "@/components/main/main-registration-list";
import {
  formatMonthLabel,
  getEventDdayLabel,
  getKoreanToday,
  getMonthSummaries,
  getRegistrationStatus,
  getThisMonthMarathons,
  toListData,
} from "@/lib/marathons";

const MAX_ITEMS = 12;

// 이번 달은 한국 시간 기준으로 계산해요. (1월이 되면 자동으로 "1월에 열리는 대회")
// 1시간마다 갱신해서 지난 대회는 빠지고 D-day가 맞게 유지돼요.
async function getThisMonthData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const today = getKoreanToday(now);
  const list = getThisMonthMarathons(now);

  const monthKey = today.slice(0, 7);
  // 대회가 있는 다음 달 (배너용)
  const nextMonth = getMonthSummaries().find((s) => s.month > monthKey)?.month ?? null;

  return {
    today,
    monthKey,
    nextMonth,
    total: list.length,
    items: list.slice(0, MAX_ITEMS).map((marathon) => {
      return {
        item: toListData(marathon, now),
        sideLabel: getEventDdayLabel(marathon, now),
        badge: getRegistrationStatus(marathon, now), // 색은 상태별로 자동
      };
    }),
  };
}

export async function MainThisMonth() {
  const { today, monthKey, nextMonth, total, items } = await getThisMonthData();
  const month = Number(monthKey.slice(5));

  return (
    <MainRegistrationList
      id="this-month-title"
      eyebrow={`${month}월`}
      title={
        <>
          {month}월에 열리는
          <br />
          마라톤 대회를 확인하세요!
        </>
      }
      today={today}
      statusText={`기준 ${month}월 남은 대회`}
      total={total}
      viewAllHref={`/marathon/month/${monthKey}`}
      viewAllLabel={`${formatMonthLabel(monthKey)} 마라톤 대회`}
      badge="접수중"
      items={items}
      promo={
        nextMonth
          ? {
              href: `/marathon/month/${nextMonth}`,
              title: `${formatMonthLabel(nextMonth)} 마라톤 일정 미리 보기`,
              description: "다음 달 대회도 미리 확인하고 접수를 준비하세요",
              icon: <CalendarRange className="size-5" aria-hidden="true" />,
            }
          : undefined
      }
    />
  );
}
