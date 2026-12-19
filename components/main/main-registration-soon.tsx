import { cacheLife } from "next/cache";
import { Mail, Smartphone } from "lucide-react";

import { MainRegistrationList } from "@/components/main/main-registration-list";
import { APP_TOSS_URL } from "@/lib/constants";
import {
  type Marathon,
  formatMarathonDate,
  getActiveRegistration,
  getAdditionalRegistrationStatus,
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
  // 추가 접수 예정인 대회는 아래 "추가 접수 예정" 표로 따로 보여줘요. (접수중 섹션과 같은 방식)
  const all = getUpcomingRegistrations(now);
  const isAdditional = (m: Marathon) => getAdditionalRegistrationStatus(m, now) === "접수예정";
  const toItems = (list: Marathon[]) =>
    list.slice(0, MAX_ITEMS).map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getOpeningLabel(marathon, now), // 추가 접수는 추가 접수 시작일 기준
      openingLabel: getOpeningDate(marathon, now),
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

/** "12월 10일(목) 14:00 접수 시작" (추가 접수가 있으면 추가 접수 날짜) */
function getOpeningDate(marathon: Marathon, now: number): string | undefined {
  const { startDate, startTime } = getActiveRegistration(marathon, now);
  if (!startDate) return undefined;
  const date = formatMarathonDate(startDate).replace(/^\d+년 /, "");
  return `${date}${startTime ? ` ${startTime}` : ""} 접수 시작`;
}

export async function MainRegistrationSoon() {
  const { today, total, items, additionalTotal, additionalItems } =
    await getUpcomingRegistrationData();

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
      secondary={{
        statusText: "기준 추가 접수 예정",
        total: additionalTotal,
        viewAllHref: "/marathon/upcoming",
        viewAllLabel: "추가 접수 예정 대회",
        badge: "추가접수예정",
        items: additionalItems,
        // 대회 수가 홀수일 때 오른쪽 빈칸에 보여줘요 (PC)
        promo: {
          href: "/newsletter",
          title: "추가 접수 소식, 뉴스레터로 받아보세요",
          description: "매주 월요일 접수 일정 정리해서 보내 드려요",
          icon: <Mail className="size-5" aria-hidden="true" />,
        },
      }}
    />
  );
}
