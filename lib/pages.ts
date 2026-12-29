import { cacheLife } from "next/cache";

import { getActiveInstagramEvents } from "@/lib/instagram-events";
import { getCalendarSchedule } from "@/lib/kakao/event";
import type { CalendarKind } from "@/lib/kakao/types";
import {
  type Marathon,
  buildMarathonMetaDescription,
  buildMarathonTitle,
  hasBatchim,
  getActiveRegistration,
  getAdditionalRegistrationStatus,
  getClosingLabel,
  getMarathonBySlug,
  getMarathonDDay,
  getMonthSummaries,
  isDomestic,
  formatMonthLabel,
  getKoreanToday,
  getMonthStats,
  getOpenRegistrations,
  getOpeningLabel,
  getRegistrationStatus,
  getRunningMarathons,
  getTbaRegistrations,
  isCancelled,
  isMonthOnlyDate,
  getUpcomingMarathons,
  getUpcomingRegistrations,
  toListData,
} from "@/lib/marathons";

// 대회 목록 페이지(/marathon, /marathon/open, /marathon/upcoming)가 같이 쓰는 데이터
// 접수 상태·D-day는 시간에 따라 바뀌므로 1시간마다 다시 계산해요.
// (proxy.ts가 lib/marathons.ts를 쓰기 때문에 캐시 함수는 이 파일에 따로 둬요)

export type ListPageKind = "all" | "open" | "upcoming" | "tba" | "closed";

export async function getMarathonListPage(kind: ListPageKind) {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const upcoming = getUpcomingMarathons(now);

  const list: Marathon[] =
    kind === "open"
      ? getOpenRegistrations(now)
      : kind === "upcoming"
        ? getUpcomingRegistrations(now)
        : kind === "tba"
          ? getTbaRegistrations(now) // 개최일 순, 오른쪽 글씨는 개최 D-day
          : kind === "closed"
            ? upcoming.filter((m) => getRegistrationStatus(m, now) === "접수마감") // 개최일 순
            : upcoming;

  const stats = getMonthStats(list);
  const first = list[0];

  return {
    today: getKoreanToday(now),
    mainYear: getMainYear(list),
    total: list.length,
    topRegions: stats.topRegions,
    // 접수 상태별 개수 (/marathon 소개 문구)
    counts: {
      open: getOpenRegistrations(now).length,
      upcoming: getUpcomingRegistrations(now).length,
      tba: getTbaRegistrations(now).length,
    },
    // 지난 대회 수 (대회일정 "지난 대회 보기" 버튼)
    pastCount: getRunningMarathons().filter((m) => m.event.startDate < getKoreanToday(now)).length,
    // 소개 문구용: 마감(또는 접수 시작)이 가장 가까운 대회
    first: first
      ? {
          name: first.name,
          eventDate: formatShortDate(first.event.startDate),
          endDate: first.registration.endDate ? formatShortDate(first.registration.endDate) : null,
          startDate: first.registration.startDate
            ? formatShortDate(first.registration.startDate)
            : null,
        }
      : null,
    items: list.map((m) => ({
      ...toListData(m, now),
      sideLabel:
        kind === "open"
          ? getClosingLabel(m, now)
          : kind === "upcoming"
            ? getOpeningLabel(m, now)
            : undefined,
    })),
  };
}

export type MarathonListPageData = Awaited<ReturnType<typeof getMarathonListPage>>;

/** 지난 대회 (개최일이 지난 대회, 최근 순) — 대회일정 페이지의 "지난 대회 보기"에서 불러와요 */
export async function getPastMarathonList() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const today = getKoreanToday(now);
  return getRunningMarathons()
    .filter((m) => m.event.startDate < today)
    .reverse()
    .map((m) => ({ ...toListData(m, now), dday: "대회 종료" })); // D-day 대신
}

/** 대회가 가장 많은 연도 (예: 2026년 12월 기준 남은 대회 → 2027) */
function getMainYear(list: Marathon[]): string {
  const counts = new Map<string, number>();
  for (const m of list) {
    const year = m.event.startDate.slice(0, 4);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return (
    [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ??
    ""
  );
}

/** "2026-12-03" → "12월 3일" */
function formatShortDate(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일`;
}

/**
 * 대회 이름 끝 글자의 받침에 맞춰 "이에요" / "예요"를 골라요.
 * 예: "…마라톤대회" → "예요", "…마라톤" → "이에요", "…2026" → "이에요"(육)
 */
export function copula(name: string): string {
  return hasBatchim(name) ? "이에요" : "예요";
}

/** "서울 18개, 경기 10개, 충남 6개" */
export function formatTopRegions(data: MarathonListPageData): string {
  return data.topRegions.map(([name, count]) => `${name} ${count}개`).join(", ");
}

// ==========================================================
// 링크 모음 (/link) — SNS 프로필에 거는 페이지
// 국내 대회만 보여주고, 누르면 공식 접수 페이지로 바로 가요.
// ==========================================================
const LINK_OPEN_MAX = 20;

export type LinkRace = {
  slug: string;
  name: string;
  href: string;
  badge: string;
  isToday: boolean; // 오늘 접수 시작 (이벤트는 오늘 응모 마감)
};

export async function getLinkPage() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const today = getKoreanToday(now);
  // 추가 접수 중인 대회는 추가 접수 일정으로 날짜를 계산해요.
  const withSchedule = (m: Marathon) => ({ m, schedule: getActiveRegistration(m, now) });
  const base = (m: Marathon) => ({
    slug: m.slug,
    name: m.name,
    // 공식 접수 페이지 → 대회 홈페이지 → 런조아 상세 페이지 순으로 연결해요.
    href: m.registration.site || m.event.site || `/marathon/${m.slug}`,
  });

  const open = getOpenRegistrations(now)
    .filter(isDomestic)
    .map(withSchedule)
    .sort((a, b) =>
      (a.schedule.endDate ?? "9999-12-31").localeCompare(b.schedule.endDate ?? "9999-12-31"),
    );

  // 오늘 접수가 시작된 대회는 그날 자정까지 "접수 예정"에 남겨 둬요.
  const upcoming = [
    ...open.filter(({ schedule }) => schedule.startDate === today),
    ...getUpcomingRegistrations(now).filter(isDomestic).map(withSchedule),
  ]
    .filter(({ schedule }) => schedule.startDate)
    .sort((a, b) =>
      `${a.schedule.startDate}${a.schedule.startTime ?? ""}`.localeCompare(
        `${b.schedule.startDate}${b.schedule.startTime ?? ""}`,
      ),
    );

  // 인스타그램 무료 참가권 이벤트 (data/events.json · 응모 기간인 것만, 마감이 가까운 순)
  const events = getActiveInstagramEvents(now)
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
    .map(
      (e): LinkRace => ({
        slug: e.href, // 대회 slug가 없어서 게시물 주소를 key로 써요
        name: e.name,
        href: e.href,
        badge: `참가권 ${e.tickets}장 · ${e.endDate === today ? "오늘" : formatShortDate(e.endDate)} 마감`,
        isToday: e.endDate === today,
      }),
    );

  return {
    year: getMainYear(getUpcomingMarathons(now)),
    events,
    upcoming: upcoming.map(({ m, schedule }): LinkRace => {
      const isToday = schedule.startDate === today;
      const time = schedule.startTime ? ` ${schedule.startTime}` : "";
      return {
        ...base(m),
        badge: isToday
          ? `오늘${time} 접수 시작`
          : `${formatShortDate(schedule.startDate ?? "")}${time} 접수`,
        isToday,
      };
    }),
    open: open.slice(0, LINK_OPEN_MAX).map(
      ({ m, schedule }): LinkRace => ({
        ...base(m),
        badge: getClosingLabel({ ...m, registration: { ...m.registration, ...schedule } }, now),
        isToday: false,
      }),
    ),
    openTotal: open.length,
  };
}

// ==========================================================
// 대회 상세 (/marathon/[slug])
// 접수 상태·D-day가 시간에 따라 바뀌므로 1시간마다 다시 계산해요.
// ==========================================================
export type CalendarItem = {
  kind: CalendarKind;
  label: string; // 버튼 이름 (뒤에 "추가하기"가 붙어요)
  date: string;
  time: string | null;
};

/** 톡캘린더에 추가할 수 있는 일정 (지났거나 취소된 대회는 빈 목록) */
function getCalendarItems(m: Marathon, now: number): CalendarItem[] {
  const today = getKoreanToday(now);
  // 월만 나온 대회예정("2027-05")은 달력에 넣을 날짜가 없어요
  if (isCancelled(m) || isMonthOnlyDate(m.event.startDate) || m.event.startDate < today) return [];

  const race = getCalendarSchedule(m, "race", now);
  const raceItem = { kind: "race" as const, date: m.event.startDate, time: race.startTime ?? null };

  // 접수예정 대회는 접수 시작일도 추가할 수 있어서 버튼 이름으로 구분해요.
  const { startDate, startTime } = getCalendarSchedule(m, "registration", now);
  if (getRegistrationStatus(m, now) === "접수예정" && startDate && startDate >= today) {
    return [
      { ...raceItem, label: "대회일정" },
      { kind: "registration", label: "접수일정", date: startDate, time: startTime ?? null },
    ];
  }
  return [{ ...raceItem, label: "카카오톡 캘린더에" }];
}

export async function getMarathonDetail(slug: string) {
  "use cache";
  cacheLife("hours");

  const marathon = getMarathonBySlug(slug);
  if (!marathon) return null;

  const now = Date.now();
  return {
    marathon,
    today: getKoreanToday(now),
    status: getRegistrationStatus(marathon, now),
    additionalStatus: getAdditionalRegistrationStatus(marathon, now),
    dday: getMarathonDDay(marathon.event.startDate, now),
    calendarItems: getCalendarItems(marathon, now),
    related: getRelatedMarathons(marathon, now),
    // SEO: 검색 결과 제목 · 설명 (데이터로 자동 생성)
    seoTitle: buildMarathonTitle(marathon),
    seoDescription: buildMarathonMetaDescription(marathon, now),
  };
}

// ==========================================================
// 상세 페이지 하단: 다른 대회 (지도 아래 2칸)
// SEO: 페이지마다 지역·달에 따라 목록이 달라서 내부 링크가 골고루 퍼지고,
//      "월별 전체보기"가 월별 페이지(허브)로 링크를 모아줘요.
// ==========================================================
const RELATED_MAX = 5;
const RELATED_MIN_SAME_REGION = 3;

/** 같은 대회의 다른 회차 찾기용: 연도·회차·띄어쓰기를 뺀 이름 */
function editionKey(name: string): string {
  return name
    .replace(/20\d{2}/g, "")
    .replace(/제?\s*\d+\s*회/g, "")
    .replace(/[\s()[\]·,]/g, "")
    .replace(/대회/g, "")
    .toLowerCase();
}

function getRelatedMarathons(current: Marathon, now: number) {
  const today = getKoreanToday(now);
  const upcoming = getUpcomingMarathons(now).filter((m) => m.slug !== current.slug);

  // 1) 왼쪽: 같은 지역에서 곧 열리는 대회 (해외 대회는 해외끼리) — 지금 접수 중인 대회만
  const openNow = upcoming.filter((m) => getRegistrationStatus(m, now) === "접수중");
  const sameRegion = (m: Marathon) =>
    isDomestic(current)
      ? isDomestic(m) && m.location.region === current.location.region
      : !isDomestic(m);
  const regionLabel = isDomestic(current) ? (current.location.region ?? "같은 지역") : "해외";
  let regionList = openNow.filter(sameRegion).slice(0, RELATED_MAX);
  const regionFilled = regionList.length < RELATED_MIN_SAME_REGION;
  if (regionFilled) {
    // 같은 지역 대회가 적으면 날짜가 가까운 다른 접수 중 대회로 채워요
    const used = new Set(regionList.map((m) => m.slug));
    regionList = [...regionList, ...openNow.filter((m) => !used.has(m.slug))].slice(0, RELATED_MAX);
  }
  const regionSlugs = new Set(regionList.map((m) => m.slug));

  // 2) 오른쪽: 같은 달에 열리는 다른 대회 (접수 중인 대회가 먼저)
  //    지난 대회 페이지면 "이번 달"을 보여주고, 그 달에 남은 대회가 없으면 다음 달로 넘어가요.
  const eventMonth = current.event.startDate.slice(0, 7);
  const startMonth = current.event.startDate >= today ? eventMonth : today.slice(0, 7);
  const months = getMonthSummaries()
    .map((s) => s.month)
    .filter((m) => m >= startMonth);
  let monthKey = startMonth;
  let monthList: Marathon[] = [];
  for (const key of months) {
    monthList = upcoming.filter(
      (m) => m.event.startDate.startsWith(`${key}-`) && !regionSlugs.has(m.slug),
    );
    monthKey = key;
    if (monthList.length > 0) break;
  }

  // 3) 같은 대회의 다음 회차 (지난 대회 페이지에서 특히 유용해요)
  const key = editionKey(current.name);
  const nextEdition = upcoming.find(
    (m) => m.event.startDate > current.event.startDate && editionKey(m.name) === key,
  );

  return {
    region: {
      title: regionFilled ? "곧 열리는 다른 대회" : `${regionLabel}에서 곧 열리는 대회`,
      items: regionList.map((m) => toListData(m, now)),
    },
    month: {
      title: `${Number(monthKey.slice(5))}월에 열리는 다른 대회`,
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      // 접수 중인 대회를 먼저, 나머지는 개최일 순으로 뒤에 채워요
      items: [
        ...monthList.filter((m) => getRegistrationStatus(m, now) === "접수중"),
        ...monthList.filter((m) => getRegistrationStatus(m, now) !== "접수중"),
      ]
        .slice(0, RELATED_MAX)
        .map((m) => toListData(m, now)),
    },
    nextEdition: nextEdition
      ? { slug: nextEdition.slug, name: nextEdition.name, startDate: nextEdition.event.startDate }
      : null,
  };
}

export type MarathonDetailData = NonNullable<Awaited<ReturnType<typeof getMarathonDetail>>>;
