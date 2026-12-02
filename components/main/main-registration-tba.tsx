import { cacheLife } from "next/cache";

import {
  InstagramIcon,
  MainRegistrationList,
} from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL } from "@/lib/constants";
import {
  getEventDdayLabel,
  getKoreanToday,
  getTbaRegistrations,
  toListData,
} from "@/lib/marathons";

const MAX_ITEMS = 12;

// 접수 일정이 발표되면 자동으로 "접수 예정"으로 옮겨가요. (1시간마다 갱신)
async function getTbaRegistrationData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const list = getTbaRegistrations(now);

  return {
    today: getKoreanToday(now),
    total: list.length,
    items: list.slice(0, MAX_ITEMS).map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getEventDdayLabel(marathon, now),
    })),
  };
}

export async function MainRegistrationTba() {
  const { today, total, items } = await getTbaRegistrationData();

  return (
    <MainRegistrationList
      id="registration-tba-title"
      eyebrow="접수미정"
      title={
        <>
          접수 일정을 기다리는
          <br />
          마라톤 대회를 확인하세요!
        </>
      }
      today={today}
      statusText="기준 접수 미정"
      total={total}
      viewAllHref="/marathon/tba"
      viewAllLabel="접수 미정 대회"
      badge="접수미정"
      tone="emerald"
      items={items}
      promo={{
        href: APP_INSTAGRAM_URL,
        external: true,
        title: "접수 일정이 나오면 알려드려요",
        description: "@runzoa_official 인스타그램에서 가장 먼저 확인하기",
        icon: <InstagramIcon className="bg-emerald-600" />,
      }}
    />
  );
}
