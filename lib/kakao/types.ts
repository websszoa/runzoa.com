// 톡캘린더: 브라우저와 서버가 같이 쓰는 모양 (app/kakao-calendar ↔ components/calendar)

/** race: 대회일 · registration: 접수 시작일 */
export type CalendarKind = "race" | "registration";

/** GET /kakao-calendar */
export type CalendarStatus = {
  connected: boolean;
  added: string[]; // 이미 추가한 일정 (calendarKey)
};

/** POST /kakao-calendar 가 한 줄씩 보내는 진행 상황. 마지막 줄은 항상 done 또는 error예요. */
export type CalendarProgress =
  | { type: "step"; step: CalendarStep }
  | { type: "done"; alreadyAdded: boolean; saved: SavedEntry[] }
  | { type: "error"; message: string; reconnect?: boolean };

/** 추가 완료 창에 보여줄 한 줄 (예: 일정 · 2026년 12월 5일(토)) */
export type SavedEntry = { label: string; value: string };

export type CalendarStep = "login" | "connection" | "saving";

export const calendarKey = (slug: string, kind: CalendarKind) => `${slug}:${kind}`;
