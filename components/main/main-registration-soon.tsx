import { cacheLife } from "next/cache";
import { Smartphone } from "lucide-react";

import { MainRegistrationList } from "@/components/main/main-registration-list";
import { APP_TOSS_URL } from "@/lib/constants";
import {
  type Marathon,
  formatMarathonDate,
  getActiveRegistration,
  getKoreanToday,
  getOpeningLabel,
  getUpcomingRegistrations,
  toListData,
} from "@/lib/marathons";

const MAX_ITEMS = 12;

// "접수 예정"도 시간이 지나면 바뀌어요. (접수중 섹션과 같은 방식으로 1시간마다 갱신)
async function getUpcomingRegistrationData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const list = getUpcomingRegistrations(now);

  return {
    today: getKoreanToday(now),
    total: list.length,
    items: list.slice(0, MAX_ITEMS).map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getOpeningLabel(marathon, now),
      openingLabel: getOpeningDate(marathon, now),
    })),
  };
}

/** "12월 10일(목) 14:00 접수 시작" (추가 접수가 있으면 추가 접수 날짜) */
function getOpeningDate(marathon: Marathon, now: number): string | undefined {
  const { startDate, startTime } = getActiveRegistration(marathon, now);
  if (!startDate) return undefined;
  const date = formatMarathonDate(startDate).replace(/^\d+년 /, "");
  return `${date}${startTime ? ` ${startTime}` : ""} 접수 시작`;
}

export async function MainRegistrationSoon() {
  const { today, total, items } = await getUpcomingRegistrationData();

  return (
    <MainRegistrationList
      id="registration-soon-title"
      eyebrow="접수예정"
      title={
        <>
          곧 접수가 시작되는
          <br />
          마라톤 대회를 확인하세요!
        </>
      }
      today={today}
      statusText="기준 접수 예정"
      total={total}
      viewAllHref="/marathon/upcoming"
      viewAllLabel="접수 예정 대회"
      badge="접수예정"
      tone="blue"
      items={items}
      promo={{
        href: APP_TOSS_URL,
        external: true,
        title: "이제 토스 앱에서도 런조아를 만나보세요",
        description: "앱 설치 없이 토스에서 접수 일정 확인하기",
        icon: <Smartphone className="size-5" aria-hidden="true" />,
      }}
    />
  );
}
