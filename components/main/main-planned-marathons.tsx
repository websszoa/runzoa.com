import { cacheLife } from "next/cache";

import {
  InstagramIcon,
  MainRegistrationList,
} from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL } from "@/lib/constants";
import {
  getEventDdayLabel,
  getKoreanToday,
  getPlannedMarathons,
  toListData,
} from "@/lib/marathons";

// 메인 "대회예정" 섹션: JSON에서 "status": "대회예정"인 대회 (공식 발표 전, 예상 개최일)
// 상세 페이지를 미리 만들어서 검색에 노출해요. 개최일이 확정되면 status를 비우세요 → 일반 대회로 옮겨가요 (주소는 그대로).
// 디자인은 접수미정 섹션과 같은 틀(main-registration-list.tsx), 색은 남색 계열(indigo)

async function getPlannedData() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const list = getPlannedMarathons();
  return {
    today: getKoreanToday(now),
    total: list.length,
    items: list.map((marathon) => ({
      item: toListData(marathon, now),
      sideLabel: getEventDdayLabel(marathon, now), // 개최 D-day
    })),
  };
}

export async function MainPlannedMarathons() {
  const { today, total, items } = await getPlannedData();

  return (
    <MainRegistrationList
      id="planned-marathons-title"
      eyebrow="대회예정"
      title={
        <>
          개최가 예정된
          <br />
          마라톤 대회를 미리 확인하세요!
        </>
      }
      today={today}
      statusText="기준 대회 예정"
      total={total}
      viewAllLabel="대회 예정"
      badge="대회예정"
      tone="indigo"
      items={items}
      promo={{
        href: APP_INSTAGRAM_URL,
        external: true,
        title: "대회 일정이 확정되면 알려드려요",
        description: "@runzoa_official 인스타그램에서 가장 먼저 확인하기",
        icon: <InstagramIcon className="bg-indigo-900" />,
      }}
    />
  );
}
