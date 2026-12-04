import eventData from "@/data/events.json";
import { getKoreanToday } from "@/lib/marathons";

// 인스타그램 무료 참가권 댓글 이벤트 (메인 "접수중" 위 배너: components/main/main-event.tsx)
// 이벤트와 배너 문구는 data/events.json에서 고쳐요. 토스 미니앱(runzoa-app)도 GitHub에서 같은 파일을 읽도록
// 만든 형식이라, 파일 위치나 항목 이름을 바꾸면 미니앱 배너가 안 나올 수 있어요.
// 응모 기간이 아니면 자동으로 숨겨지고,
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

const INSTAGRAM_EVENTS: InstagramEvent[] = eventData.events;

/** 배너 제목 (줄마다 한 칸, {total}은 무료 참가권 합계로 바뀌어요) */
export function getEventTitle(total: number): string[] {
  return eventData.title.map((line) => line.replace("{total}", String(total)));
}

export const EVENT_DESCRIPTION: string = eventData.description;

/** 지금 응모할 수 있는 이벤트 (한국 시간) */
export function getActiveInstagramEvents(now: number): InstagramEvent[] {
  const today = getKoreanToday(now);
  return INSTAGRAM_EVENTS.filter((e) => e.startDate <= today && today <= e.endDate);
}
