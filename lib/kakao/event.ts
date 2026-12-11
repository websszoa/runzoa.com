import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
import type { CalendarKind, SavedEntry } from "@/lib/kakao/types";
import {
  type Marathon,
  formatMarathonDate,
  getActiveRegistration,
  toListData,
} from "@/lib/marathons";

// 대회 데이터 → 톡캘린더 일정
// 카카오 규칙: 제목 50자 · 설명 5,000자 · 시각은 UTC로 5분 단위 · 종일 일정의 끝은 "다음 날 0시"

const FIVE_MINUTES = 5 * 60_000;
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/**
 * 일정에 넣을 날짜와 시각. 접수 일정이 없으면 startDate가 null이에요.
 * 여러 날 열리는 대회도 시작하는 날 하루만 넣어요. (끝나는 시각은 마지막 날 것이라 쓰지 않아요)
 */
export function getCalendarSchedule(m: Marathon, kind: CalendarKind, now: number) {
  if (kind === "registration") {
    const { startDate, startTime } = getActiveRegistration(m, now);
    return { startDate, startTime, endTime: null };
  }
  const { startDate, startTime, endDate, endTime } = m.event;
  const isOneDay = !endDate || endDate === startDate;
  return { startDate, startTime, endTime: isOneDay ? (endTime ?? null) : null };
}

/** 대회 정보 줄 (톡캘린더·네이버 공유 캘린더 일정의 설명과 추가 완료 창이 같이 써요) */
export function getCalendarDetails(m: Marathon, kind: CalendarKind): SavedEntry[] {
  const isRegistration = kind === "registration";
  const { venue, address } = m.location;
  const { distances, priceLabel } = toListData(m);
  const site = isRegistration
    ? m.registration.site || m.event.site
    : m.event.site || m.registration.site;

  const details = [
    { label: "대회명", value: m.name },
    { label: "대회일", value: isRegistration && formatMarathonDate(m.event.startDate) },
    { label: "장소", value: venue },
    { label: "주소", value: address },
    { label: "종목", value: distances.join(" / ") },
    { label: "참가비", value: priceLabel },
    { label: "사이트", value: site },
  ];
  // 값이 없는 줄은 빼요.
  return details.flatMap(({ label, value }) => (value ? [{ label, value }] : []));
}

export function buildKakaoEvent(m: Marathon, kind: CalendarKind, now: number) {
  const schedule = getCalendarSchedule(m, kind, now);
  if (!schedule.startDate) return null;

  const isRegistration = kind === "registration";
  const description = [
    ...getCalendarDetails(m, kind).map(({ label, value }) => `${label} : ${value}`),
    "",
    "* 일정은 변경될 수 있으니 공식 홈페이지에서 꼭 확인해 주세요.",
    `${APP_NAME}에서 보기 : ${APP_SITE_URL}/marathon/${m.slug}`,
  ].join("\n");

  const locationName = m.location.venue || m.location.address;
  return {
    title: cut(isRegistration ? `[접수] ${m.name}` : m.name, 50),
    description: cut(description, 5000),
    ...buildTime({ ...schedule, startDate: schedule.startDate }, isRegistration),
    ...(!isRegistration &&
      locationName && {
        location: {
          name: locationName,
          ...(m.location.address && { address: m.location.address }),
        },
      }),
  };
}

function buildTime(
  { startDate, startTime, endTime }: { startDate: string; startTime: string | null; endTime: string | null },
  isRegistration: boolean,
) {
  // 시작 시각이 없으면 종일 일정
  if (!startTime) {
    const start = Date.parse(`${startDate}T00:00:00Z`);
    return {
      time: {
        start_at: toUtc(start),
        end_at: toUtc(start + DAY),
        all_day: true,
        time_zone: "Asia/Seoul",
      },
    };
  }

  const start = koreanTime(startDate, startTime);
  const end = endTime ? koreanTime(startDate, endTime) : 0;
  // 끝나는 시각을 모르면 대회는 4시간, 접수는 1시간으로 넣어요. (카카오는 끝 시각이 필수)
  // 밤에 시작해도 다음 날로 넘어가지 않게 23:55까지만 넣어요.
  const estimatedEnd = Math.max(
    start + FIVE_MINUTES,
    Math.min(start + (isRegistration ? 1 : 4) * HOUR, koreanTime(startDate, "23:55")),
  );
  return {
    time: {
      start_at: toUtc(start),
      end_at: toUtc(end > start ? end : estimatedEnd),
      all_day: false,
      time_zone: "Asia/Seoul",
    },
    // 알림(분 전): 대회는 하루 전 · 1시간 전, 접수는 하루 전 · 10분 전
    reminders: isRegistration ? [1440, 10] : [1440, 60],
  };
}

/** 한국 시각 → timestamp. "11:11" 같은 시각은 5분 단위로 내려요. (11:10) */
function koreanTime(date: string, time: string): number {
  const value = Date.parse(`${date}T${time}+09:00`);
  return Math.floor(value / FIVE_MINUTES) * FIVE_MINUTES;
}

const toUtc = (value: number) => new Date(value).toISOString().replace(".000Z", "Z");
const cut = (text: string, max: number) => Array.from(text).slice(0, max).join("");

/** 톡캘린더에 저장한 내용을 추가 완료 창에 보여줄 모양으로 */
export function describeKakaoEvent(
  m: Marathon,
  kind: CalendarKind,
  event: NonNullable<ReturnType<typeof buildKakaoEvent>>,
  now: number,
): SavedEntry[] {
  // 창에는 간단히 보여줘요. (톡캘린더 일정의 설명에는 모두 들어가요)
  const [title, ...details] = getCalendarDetails(m, kind).filter(
    ({ label }) => !["주소", "종목", "참가비"].includes(label),
  );

  return [
    title,
    {
      label: kind === "race" ? "일정" : "접수 시작",
      value: formatMarathonDate(getCalendarSchedule(m, kind, now).startDate), // 날짜만
    },
    ...details,
    ...("reminders" in event
      ? [{ label: "알림", value: kind === "race" ? "하루 전, 1시간 전" : "하루 전, 10분 전" }]
      : []),
  ];
}
