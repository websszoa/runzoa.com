import { cacheLife } from "next/cache";
import { CalendarRange } from "lucide-react";

import { MainRegistrationList } from "@/components/main/main-registration-list";
import {
  formatMonthLabel,
  getEventDdayLabel,
  getKoreanToday,
  getRegistrationStatus,
  getThisMonthMarathons,
  toListData,
} from "@/lib/marathons";

// 메인 맨 위(접수중 위): 오늘 열리는 대회
// 오늘 대회가 없으면 섹션 전체가 안 보여요. (MainRegistrationList가 빈 목록이면 그리지 않아요)
// 1시간마다 다시 계산해서 날짜가 바뀌면 자동으로 그날 대회로 바뀌어요.
async function getTodayData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const today = getKoreanToday(now);
  const list = getThisMonthMarathons(now).filter((m) => m.event.startDate === today);

  return {
    today,
    total: list.length,
    items: list.map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getEventDdayLabel(marathon, now), // "오늘 개최"
      badge: getRegistrationStatus(marathon, now),
    })),
  };
}

export async function MainToday() {
  const { today, total, items } = await getTodayData();
  const monthKey = today.slice(0, 7);

  return (
    <MainRegistrationList
      id="today-title"
      eyebrow="오늘 개최"
      title={
        <>
          오늘 열리는
          <br />
          마라톤 대회를 응원해요!
        </>
      }
      today={today}
      statusText="오늘 열리는 대회"
      total={total}
      viewAllHref={`/marathon/month/${monthKey}`}
      viewAllLabel={`${formatMonthLabel(monthKey)} 마라톤 대회`}
      badge="접수마감"
      items={items}
      tone="violet"
      promo={{
        href: `/marathon/month/${monthKey}`,
        title: `${formatMonthLabel(monthKey)} 마라톤 일정 보기`,
        description: "이번 달 다른 대회도 한눈에 확인하세요",
        icon: <CalendarRange className="size-5" aria-hidden="true" />,
      }}
    />
  );
}
