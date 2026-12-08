import { cacheLife } from "next/cache";
import { Smartphone } from "lucide-react";

import {
  InstagramIcon,
  MainRegistrationList,
} from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL, APP_TOSS_URL } from "@/lib/constants";
import {
  type Marathon,
  getAdditionalRegistrationStatus,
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
  // 추가 접수 중인 대회는 아래 "추가 접수" 표로 따로 보여줘요.
  const all = getOpenRegistrations(now);
  const isAdditional = (m: Marathon) => getAdditionalRegistrationStatus(m, now) === "접수중";
  const toItems = (list: Marathon[]) =>
    list.slice(0, MAX_ITEMS).map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getClosingLabel(marathon, now), // 추가 접수는 추가 접수 마감일 기준
    }));
  const regular = all.filter((m) => !isAdditional(m));
  const additional = all.filter(isAdditional);

  return {
    today: getKoreanToday(now),
    total: regular.length,
    items: toItems(regular),
    additionalTotal: additional.length,
    additionalItems: toItems(additional),
  };
}

export async function MainOpenRegistration() {
  const { today, total, items, additionalTotal, additionalItems } =
    await getOpenRegistrationData();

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
      secondary={{
        statusText: "기준 추가 접수 중",
        total: additionalTotal,
        viewAllHref: "/marathon/open",
        viewAllLabel: "추가 접수 중 대회",
        badge: "추가접수",
        items: additionalItems,
        // 대회 수가 홀수일 때 오른쪽 빈칸에 보여줘요 (PC)
        promo: {
          href: APP_TOSS_URL,
          external: true,
          title: "놓친 대회 접수 소식, 토스 알림으로 받아보세요",
          description: "앱 설치 없이 토스에서 접수 시작 알림 받기",
          icon: <Smartphone className="size-5" aria-hidden="true" />,
        },
      }}
    />
  );
}
