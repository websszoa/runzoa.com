import { cacheLife } from "next/cache";

import {
  getOpenRegistrations,
  getTbaRegistrations,
  getUpcomingRegistrations,
} from "@/lib/marathons";

// 상단 메뉴(page-header-nav.tsx)와 모바일 하단 메뉴(page-bottom-nav.tsx)의 숫자 원:
// 접수 상태별 대회 수 (/marathon 소개 문구와 같은 값). 메뉴 주소 → 개수
// 대회 데이터를 읽어서 서버에서만 써요. (lib/navigation.ts는 브라우저에서도 써서 여기 따로 둬요)
// 시간이 지나면 바뀌어서 1시간마다 다시 계산해요.
export async function getMenuCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  return {
    "/marathon/open": getOpenRegistrations(now).length,
    "/marathon/upcoming": getUpcomingRegistrations(now).length,
    "/marathon/tba": getTbaRegistrations(now).length,
  };
}

