import { cacheLife } from "next/cache";

import {
  InstagramIcon,
  MainRegistrationList,
} from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL } from "@/lib/constants";
import {
  getClosingLabel,
  getKoreanToday,
  getOpenRegistrations,
  toListData,
} from "@/lib/marathons";

const MAX_ITEMS = 12;

// "접수중"은 시간이 지나면 바뀌어요.
// "use cache" + cacheLife("hours"): 정적 HTML로 보내되(SEO·속도), 1시간마다 다시 계산해요.
async function getOpenRegistrationData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const list = getOpenRegistrations(now);

  return {
    today: getKoreanToday(now),
    total: list.length,
    items: list.slice(0, MAX_ITEMS).map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getClosingLabel(marathon, now),
    })),
  };
}

export async function MainOpenRegistration() {
  const { today, total, items } = await getOpenRegistrationData();

  return (
    <MainRegistrationList
      id="open-registration-title"
      eyebrow="접수중"
      title={
        <>
          지금 접수 중인
          <br />
          마라톤 대회를 확인하세요!
        </>
      }
      today={today}
      statusText="기준 접수 중"
      total={total}
      viewAllHref="/marathon/open"
      viewAllLabel="접수 중 대회"
      badge="접수중"
      items={items}
      promo={{
        href: APP_INSTAGRAM_URL,
        external: true,
        title: "새로운 대회 소식, 인스타그램에서 만나요",
        description: "@runzoa_official 팔로우하고 접수 소식 받기",
        icon: <InstagramIcon />,
      }}
    />
  );
}
