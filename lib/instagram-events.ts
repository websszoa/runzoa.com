import { getKoreanToday } from "@/lib/marathons";

// 인스타그램 무료 참가권 댓글 이벤트 (메인 "접수중" 위 배너: components/main/main-event.tsx)
// 새 이벤트는 아래 목록에 추가하세요. 응모 기간이 아니면 자동으로 숨겨지고,
// 진행 중인 이벤트가 하나도 없으면 배너 전체가 나오지 않아요.

export type InstagramEvent = {
  name: string; // 대회 이름 (짧게 적으면 안 잘려요)
  raceDate: string; // 대회일
  region: string;
  tickets: number; // 무료 참가권 수
  startDate: string; // 응모 시작일
  endDate: string; // 응모 마감일 (이날까지 보여요)
  href: string; // 인스타그램 게시물
};

const INSTAGRAM_EVENTS: InstagramEvent[] = [
  {
    name: "부산 다대포 마라톤",
    raceDate: "2027-03-14",
    region: "부산",
    tickets: 10,
    startDate: "2026-12-02",
    endDate: "2026-12-15",
    href: "https://www.instagram.com/p/DgbvmH4Hy96",
  },
  {
    name: "전북 3.1절 마라톤",
    raceDate: "2027-02-28",
    region: "전북",
    tickets: 12,
    startDate: "2026-11-30",
    endDate: "2026-12-15",
    href: "https://www.instagram.com/p/DgQpWecEiQy",
  },
  {
    name: "제24회 동계국제마라톤",
    raceDate: "2027-02-27",
    region: "서울",
    tickets: 5,
    startDate: "2026-11-24",
    endDate: "2026-12-15",
    href: "https://www.instagram.com/p/DgHA7uUn1K5",
  },
];

/** 지금 응모할 수 있는 이벤트 (한국 시간) */
export function getActiveInstagramEvents(now: number): InstagramEvent[] {
  const today = getKoreanToday(now);
  return INSTAGRAM_EVENTS.filter((e) => e.startDate <= today && today <= e.endDate);
}
