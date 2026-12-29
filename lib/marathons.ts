// 대회 데이터 (data/marathons_연도.json)
// 연도 파일을 추가하면 import 한 줄과 아래 ALL_MARATHONS에 한 줄만 추가하면 돼요.
// 파일을 지울 때는 반대로 import와 ALL_MARATHONS에서 그 줄을 지우세요.
import marathons2026 from "@/data/marathons_2026.json";
import marathons2027 from "@/data/marathons_2027.json";
import { getMarathonCoverUrl } from "@/lib/constants";

// ==========================================================
// 타입 (data/*.json 구조)
// ==========================================================
export type AdditionalRegistration = {
  distance?: string;
  startDate: string | null;
  endDate: string | null;
  startTime: string | null;
  endTime: string | null;
  memo?: string | null;
};

/** 접수 차수: 얼리버드 · 정규 접수처럼 나눠 받는 일정 (안내용이고, 접수 상태는 registration 날짜로 계산해요) */
export type RegistrationRound = {
  name: string;
  startDate: string;
  startTime?: string | null;
  endDate?: string | null;
  endTime?: string | null;
};

/** 대회 당일 일정: { "06:30": "집결" } 또는 날짜별 { "2026-12-05": { "06:30": "집결" } } */
export type EventSchedule = Record<string, string | Record<string, string>>;

export type Marathon = {
  slug: string;
  name: string;
  description: string | null;
  info: {
    type: string | null;
    scale: number | null;
    park?: string | null;
    souvenir?: string | null;
    program?: string | null;
  };
  event: {
    startDate: string; // "2026-04-02"
    endDate: string | null;
    startTime: string | null;
    endTime?: string | null;
    site: string | null;
    schedule?: EventSchedule | null;
  };
  registration: {
    startDate: string | null;
    endDate: string | null;
    startTime: string | null;
    endTime: string | null;
    site: string | null;
    // "대회취소" / "접수마감"(선착순 조기 마감 등)처럼 명시된 값이 날짜보다 우선해요.
    status: string | null;
    currency?: string | null;
    price: Record<string, number | string | null> | null;
    rounds?: RegistrationRound[] | null;
    additional?: AdditionalRegistration | AdditionalRegistration[] | null;
    refund?: { endDate: string | null; policy: string | null } | null;
  };
  location: {
    country: string | null;
    region: string | null;
    venue: string | null;
    naver?: string | null; // 네이버 지도 검색어
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  };
  details?: string[] | null; // 참가 안내 항목 (한 줄에 하나씩)
  hosts?: {
    organizer: string | null;
    manager: string | null;
    sponsor: string | null;
    phone: string | null;
    email: string | null;
    instagram: string | null;
  };
  /** 포스터 이미지 주소 (img.runzoa.com). 한 장이면 한 개, 여러 장이면 상세페이지에서 슬라이드 */
  images?: string[];
};

// ==========================================================
// 설정
// ==========================================================

// 런조아에서 보여주는 종목 (자전거·철인3종·하이록스 등은 제외)
export const RUNNING_TYPES = ["마라톤", "트레일러닝"] as const;

// 월별 페이지 색인 기준: 대회가 이 숫자보다 적으면 noindex
// (내용이 빈약한 페이지가 많으면 사이트 전체 평가가 떨어져요)
export const MONTH_INDEX_MIN_COUNT = 5;

// 데이터의 국내 대회는 "한국"으로 통일되어 있어요.
const DOMESTIC_COUNTRY = "한국";
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// ==========================================================
// 데이터 불러오기
// ==========================================================
const ALL_MARATHONS = [
  ...marathons2026,
  ...marathons2027,
] as unknown as Marathon[];

/** 상세페이지 이미지 목록 — JSON의 images, 비어 있으면 대표 포스터(없으면 기본 이미지) 한 장 */
export function getMarathonImages(m: Marathon): string[] {
  return m.images?.length ? m.images : [getMarathonCoverUrl(m.slug)];
}

/**
 * "status": "대회예정" — 공식 발표 전이지만 열릴 예정인 대회 (개최일은 예상 날짜로 적어요).
 * - 상세 페이지를 미리 만들어서 검색에 노출해요. 날짜·D-day는 일반 대회처럼 보여요.
 * - 대회일정·월별·접수 목록, 검색, 토스 알림에는 넣지 않고 메인 "대회예정" 섹션에서 연결해요.
 * - 개최일이 확정되면 status를 비우세요. 주소(slug)가 그대로라 검색 순위가 이어져요.
 */
function isPlannedOnly(m: Marathon): boolean {
  return m.registration.status?.replace(/\s/g, "") === "대회예정";
}

/** 대회예정 대회인지 (상단·접수 정보 배지, 안내 메시지, 메인 섹션) */
export function isPlannedMarathon(m: Marathon): boolean {
  return isPlannedOnly(m);
}

const FULL_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** 개최일이 "2027-05"처럼 월만 나온 대회 (대회예정) */
export function isMonthOnlyDate(date: string | null | undefined): boolean {
  return /^\d{4}-\d{2}$/.test(date ?? "");
}

// 여러 곳에서 자주 부르기 때문에 한 번만 걸러서 정렬해 둬요.
const RUNNING_MARATHONS: readonly Marathon[] = ALL_MARATHONS.filter(
  (m) =>
    // slug·이름·개최일이 비어 있는 항목(작성 중인 템플릿 등)과 대회예정은 제외
    m.slug?.trim() &&
    m.name?.trim() &&
    m.event.startDate &&
    !isPlannedOnly(m) &&
    (RUNNING_TYPES as readonly string[]).includes(m.info.type ?? ""),
).sort((a, b) => a.event.startDate.localeCompare(b.event.startDate));

// 대회예정: 개최일이 날짜("2027-04-11") 또는 월("2027-04")로 있는 대회만 페이지를 만들어요.
// 접수일 칸에 "2027-04"처럼 월만 적혀 있으면 날짜가 아니라서 비워요.
const PLANNED_MARATHONS: readonly Marathon[] = ALL_MARATHONS.filter(
  (m) =>
    m.slug?.trim() &&
    m.name?.trim() &&
    isPlannedOnly(m) &&
    (FULL_DATE.test(m.event.startDate ?? "") || isMonthOnlyDate(m.event.startDate)),
)
  .map((m) => ({
    ...m,
    registration: {
      ...m.registration,
      startDate: FULL_DATE.test(m.registration.startDate ?? "") ? m.registration.startDate : null,
    },
  }))
  .sort((a, b) => a.event.startDate.localeCompare(b.event.startDate));

const MARATHON_BY_SLUG = new Map(
  [...RUNNING_MARATHONS, ...PLANNED_MARATHONS].map((m) => [m.slug, m]),
);

/** 종목과 상관없이 데이터에 있는 대회 전체 (토스 미니앱은 자전거 등도 보여줘요) */
export function getAllMarathons(): readonly Marathon[] {
  return ALL_MARATHONS.filter(
    (m) => m.slug?.trim() && m.name?.trim() && m.event.startDate && !isPlannedOnly(m),
  );
}

/** 대회예정 대회 (개최 월 순) — 메인 "대회예정" 섹션 · 상세 페이지 · 사이트맵 */
export function getPlannedMarathons(): readonly Marathon[] {
  return PLANNED_MARATHONS;
}

/** 상세 페이지가 있는 대회 전체 (일반 대회 + 대회예정) — 빌드 · 사이트맵 · 없는 주소 404 검사 */
export function getDetailPageMarathons(): readonly Marathon[] {
  return [...RUNNING_MARATHONS, ...PLANNED_MARATHONS];
}

/** 런조아에서 다루는 달리기 대회 전체 (개최일 순) */
export function getRunningMarathons(): readonly Marathon[] {
  return RUNNING_MARATHONS;
}

// ==========================================================
// 월별
// ==========================================================

/** "2026-10" 형식인지 확인 */
export function isValidMonthKey(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/** 대회가 1개 이상 있는 달 목록: [{ month: "2026-04", count: 11 }, ...] */
export function getMonthSummaries(): { month: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const m of getRunningMarathons()) {
    const key = m.event.startDate.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));
}

export function getMarathonsByMonth(monthKey: string): Marathon[] {
  return getRunningMarathons().filter((m) =>
    m.event.startDate.startsWith(`${monthKey}-`),
  );
}

/** 월별 페이지 소개 문구에 쓰는 통계 */
export function getMonthStats(list: Marathon[]) {
  const byType = countBy(list, (m) => m.info.type ?? "기타");
  const byRegion = countBy(list, (m) => getRegionLabel(m));
  const byDate = countBy(list, (m) => m.event.startDate);

  const topRegions = [...byRegion.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const busiestDay = [...byDate.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  )[0];

  return {
    total: list.length,
    marathon: byType.get("마라톤") ?? 0,
    trail: byType.get("트레일러닝") ?? 0,
    overseas: list.filter((m) => !isDomestic(m)).length,
    topRegions,
    busiestDay: busiestDay ? { date: busiestDay[0], count: busiestDay[1] } : null,
  };
}

// ==========================================================
// 접수 상태 (날짜로 계산)
// ⚠️ 현재 시각에 따라 바뀌므로, 화면에서는 "use cache" + cacheLife로 주기적으로 갱신하세요.
// ==========================================================
export type RegistrationStatus =
  | "접수중"
  | "접수예정"
  | "접수마감"
  | "접수미정"
  | "대회취소";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 오늘 날짜 "2026-12-02" */
export function getKoreanToday(now: number): string {
  return new Date(now + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** "2026-12-02" + "10:00" (한국 시간) → timestamp */
function kstTime(date: string, time: string): number {
  return new Date(`${date}T${time}+09:00`).getTime();
}

export function isCancelled(m: Marathon): boolean {
  return m.registration.status === "대회취소";
}

// 데이터에 이렇게 적혀 있으면 날짜와 상관없이 마감 (선착순 조기 마감 등)
const CLOSED_KEYWORDS = ["접수마감", "접수종료", "마감", "종료"];

/**
 * 접수 상태 — runzoa.com과 같은 순서로 판단해요.
 * 1) 대회취소  2) 추가 접수 일정  3) 데이터에 명시된 상태  4) 접수 날짜
 */
export function getRegistrationStatus(m: Marathon, now: number): RegistrationStatus {
  if (isCancelled(m)) return "대회취소";

  const additional = getAdditionalRegistrationStatus(m, now);
  if (additional) return additional;

  const explicit = getExplicitStatus(m);
  if (explicit) return explicit;

  return getScheduleStatus(m.registration, now);
}

/** 추가 접수(2차 접수 등) 상태. 추가 접수 일정이 없으면 null */
export function getAdditionalRegistrationStatus(
  m: Marathon,
  now: number,
): "접수중" | "접수예정" | "접수마감" | null {
  const entries = getAdditionalRegistrations(m).filter((e) => e.startDate || e.endDate);
  if (entries.length === 0) return null;
  if (isExplicitlyClosed(m)) return "접수마감";

  const statuses = entries.map((e) => getScheduleStatus(e, now));
  if (statuses.includes("접수중")) return "접수중";
  if (statuses.includes("접수예정")) return "접수예정";
  return "접수마감";
}

export function getAdditionalRegistrations(m: Marathon): AdditionalRegistration[] {
  const additional = m.registration.additional;
  return (Array.isArray(additional) ? additional : additional ? [additional] : []).filter(
    (e) => Object.values(e).some(Boolean),
  );
}

/** 지금 기준이 되는 접수 일정: 추가 접수가 진행 중이거나 예정이면 그 일정, 아니면 일반 접수 */
export function getActiveRegistration(
  m: Marathon,
  now: number,
): Pick<AdditionalRegistration, "startDate" | "endDate" | "startTime" | "endTime"> {
  const status = getAdditionalRegistrationStatus(m, now);
  if (status !== "접수중" && status !== "접수예정") return m.registration;
  return (
    getAdditionalRegistrations(m)
      .filter((e) => (e.startDate || e.endDate) && getScheduleStatus(e, now) === status)
      .sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? ""))[0] ?? m.registration
  );
}

function getExplicitStatus(m: Marathon): RegistrationStatus | null {
  const value = m.registration.status?.replace(/\s/g, "");
  if (!value) return null;
  if (["접수중", "진행중", "진행"].includes(value)) return "접수중";
  if (CLOSED_KEYWORDS.includes(value)) return "접수마감";
  if (["접수예정", "예정"].includes(value)) return "접수예정";
  if (["접수미정", "미정"].includes(value)) return "접수미정";
  return null;
}

function isExplicitlyClosed(m: Marathon): boolean {
  const value = m.registration.status?.replace(/\s/g, "");
  return Boolean(value && CLOSED_KEYWORDS.includes(value));
}

function getScheduleStatus(
  { startDate, endDate, startTime, endTime }: {
    startDate: string | null;
    endDate: string | null;
    startTime: string | null;
    endTime: string | null;
  },
  now: number,
): RegistrationStatus {
  if (!startDate && !endDate) return "접수미정";
  if (startDate && now < kstTime(startDate, startTime ?? "00:00")) return "접수예정";
  if (endDate && now > kstTime(endDate, endTime ?? "23:59:59")) return "접수마감";
  return "접수중";
}

/** 접수중인 대회 (아직 열리지 않은 대회만, 마감이 가까운 순) */
export function getOpenRegistrations(now: number): Marathon[] {
  const today = getKoreanToday(now);
  return getRunningMarathons()
    .filter(
      (m) => m.event.startDate >= today && getRegistrationStatus(m, now) === "접수중",
    )
    .sort((a, b) =>
      (getActiveRegistration(a, now).endDate ?? "9999-12-31").localeCompare(
        getActiveRegistration(b, now).endDate ?? "9999-12-31",
      ),
    );
}

/** 접수 미정 대회: 접수 일정이 아직 발표되지 않은 대회 (취소 제외, 개최일 순) */
export function getTbaRegistrations(now: number): Marathon[] {
  const today = getKoreanToday(now);
  return getRunningMarathons().filter(
    (m) => m.event.startDate >= today && getRegistrationStatus(m, now) === "접수미정",
  );
}

/** 이번 달(한국 시간)에 아직 열리지 않은 대회 (취소 제외, 개최일 순) */
export function getThisMonthMarathons(now: number): Marathon[] {
  const today = getKoreanToday(now);
  const monthKey = today.slice(0, 7);
  return getMarathonsByMonth(monthKey).filter(
    (m) => m.event.startDate >= today && !isCancelled(m),
  );
}

/** 대회까지 남은 날: "오늘 개최" / "D-3" */
export function getEventDdayLabel(m: Marathon, now: number): string {
  if (isMonthOnlyDate(m.event.startDate)) return getMonthOnlyLabel(m.event.startDate); // "5월"
  const days = daysFromToday(m.event.startDate, now);
  return days === 0 ? "오늘 개최" : `D-${days}`;
}

/** 접수 예정 대회 (접수 시작이 가까운 순) */
export function getUpcomingRegistrations(now: number): Marathon[] {
  const today = getKoreanToday(now);
  return getRunningMarathons()
    .filter(
      (m) => m.event.startDate >= today && getRegistrationStatus(m, now) === "접수예정",
    )
    .sort((a, b) => {
      const key = (m: Marathon) => {
        const { startDate, startTime } = getActiveRegistration(m, now);
        return `${startDate}${startTime ?? ""}`;
      };
      return key(a).localeCompare(key(b));
    });
}

/** 접수 시작 표시: "오늘 접수 시작" / "접수 D-3" */
export function getOpeningLabel(m: Marathon, now: number): string {
  const { startDate } = getActiveRegistration(m, now); // 추가 접수가 있으면 추가 접수 날짜
  if (!startDate) return "접수 예정";
  const days = daysFromToday(startDate, now);
  return days === 0 ? "오늘 접수 시작" : `접수 D-${days}`;
}

/** 접수예정 대회의 접수 시작 D-day: "D-3" / "D-DAY" (추가 접수 예정이면 추가 접수 시작일). 아니면 undefined */
function getOpeningDday(m: Marathon, now: number): string | undefined {
  if (getRegistrationStatus(m, now) !== "접수예정") return undefined;
  const { startDate } = getActiveRegistration(m, now);
  if (!startDate) return undefined;
  const days = daysFromToday(startDate, now);
  return days === 0 ? "D-DAY" : `D-${days}`;
}

/** 접수 시작 일시: "2026년 12월 28일(월) 10:00" (지금 기다리는 접수 기준, 추가접수 포함) */
function getRegistrationOpenLabel(m: Marathon, now: number): string | undefined {
  const { startDate, startTime } = getActiveRegistration(m, now);
  if (!startDate) return undefined;
  return [formatMarathonDate(startDate), startTime].filter(Boolean).join(" ");
}

function daysFromToday(date: string, now: number): number {
  const today = kstTime(getKoreanToday(now), "00:00");
  return Math.max(0, Math.round((kstTime(date, "00:00") - today) / 86_400_000));
}

/** 마감 표시: "오늘 마감" / "마감 D-3" / "선착순 마감"(마감일 없음) */
export function getClosingLabel(m: Marathon, now: number): string {
  const { endDate } = getActiveRegistration(m, now); // 추가 접수가 있으면 추가 접수 날짜
  if (!endDate) return "선착순 마감";
  const days = daysFromToday(endDate, now);
  return days === 0 ? "오늘 마감" : `마감 D-${days}`;
}

// ==========================================================
// 표시용 도우미
// ==========================================================

export function isDomestic(m: Marathon): boolean {
  return (m.location.country ?? DOMESTIC_COUNTRY) === DOMESTIC_COUNTRY;
}

/** 국내는 시·도, 해외는 나라 이름 */
export function getRegionLabel(m: Marathon): string {
  if (!isDomestic(m)) return m.location.country ?? "해외";
  return m.location.region ?? "지역 미정";
}

/** "2026-10" → "2026년 10월" */
export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  return `${year}년 ${Number(month)}월`;
}

/** "2026-10-18" → "10월 18일 (일)" */
export function formatDateLabel(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 (${getWeekday(date)})`;
}

export function getWeekday(date: string): string {
  if (isMonthOnlyDate(date)) return ""; // 월만 나온 대회예정
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

// ==========================================================
// 검색 (/marathon/search?q=)
// ==========================================================

/**
 * 비교용: 소문자 + 띄어쓰기·구두점 제거
 * - "서울 라이프마라톤" = "서울라이프 마라톤"
 * - "3.15" · "3·15" · "3-15" = "315" (대회명마다 점·가운뎃점이 섞여 있어요)
 */
function normalizeSearch(text: string): string {
  return text.toLowerCase().replace(/[\s.·・‧∙,\-_/()[\]'"]+/g, "");
}

/**
 * 대회명·지역·장소·주소·주최·종목에서 찾아요.
 * 검색어를 띄어 쓰면 모든 단어가 들어간 대회만 찾아요. ("서울 하프" → 서울 + 하프)
 */
export function searchMarathons(query: string): Marathon[] {
  const terms = query.split(/\s+/).map(normalizeSearch).filter(Boolean);
  if (terms.length === 0) return [];

  return getRunningMarathons().filter((m) => {
    const haystack = normalizeSearch(
      [
        m.name,
        getRegionLabel(m),
        m.location.region,
        m.location.venue,
        m.location.address,
        m.hosts?.organizer,
        m.info.type,
        ...Object.keys(m.registration.price ?? {}), // 종목 (5km, 하프, 풀코스 …)
      ]
        .filter(Boolean)
        .join(" "),
    );
    return terms.every((term) => haystack.includes(term));
  });
}

// ==========================================================
// 상세 페이지
// ==========================================================

/** slug로 대회 찾기 (런조아에서 다루는 종목만) */
export function getMarathonBySlug(slug: string): Marathon | undefined {
  return MARATHON_BY_SLUG.get(slug);
}

/** "2026-12-05" → "2026년 12월 5일(토)" (runzoa.com과 같은 형식) */
export function formatMarathonDate(date: string | null): string {
  if (!date) return "-";
  const [year, month, day] = date.split("-").map(Number);
  if (isMonthOnlyDate(date)) return `${year}년 ${month}월`; // 월만 나온 대회예정
  return `${year}년 ${month}월 ${day}일(${getWeekday(date)})`;
}

/** 월만 나온 개최일의 D-day 자리 글자 ("2027-05" → "5월") */
function getMonthOnlyLabel(date: string): string {
  return `${Number(date.slice(5, 7))}월`;
}

/** 개최일까지: "D-3" / "D-DAY" / 지난 대회는 "D+10" */
export function getMarathonDDay(date: string, now: number): string {
  if (isMonthOnlyDate(date)) return getMonthOnlyLabel(date);
  const days = Math.round(
    (kstTime(date, "00:00") - kstTime(getKoreanToday(now), "00:00")) / 86_400_000,
  );
  if (days === 0) return "D-DAY";
  return days > 0 ? `D-${days}` : `D+${Math.abs(days)}`;
}

/** 참가비 키에서 종목 목록 뽑기 ("하프 (11.01~11.30)" → "하프") */
export function getMarathonDistances(prices: Marathon["registration"]["price"]): string[] {
  return [
    ...new Set(
      Object.keys(prices ?? {})
        .filter((d) => d !== "5KM_FAMILY")
        .map((d) => d.replace(/\s*\(\s*\d{1,2}\.\d{1,2}\s*[~～-]\s*\d{1,2}\.\d{1,2}\s*\)\s*$/, "").trim()),
    ),
  ].filter(Boolean);
}

export function formatCurrency(price: number, currency = "KRW"): string {
  if (price === 0) return "미정";
  const code = currency.toUpperCase();
  if (code === "KRW") return `${price.toLocaleString("ko-KR")}원`;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${price.toLocaleString("en-US")} ${code}`;
  }
}

/** 참가비 요약: "30,000원 ~ 50,000원" */
export function formatMarathonPrices(
  prices: Marathon["registration"]["price"],
  currency = "KRW",
): string {
  const values = Object.values(prices ?? {}).filter((v): v is number | string => v !== null);
  if (values.length === 0) return "가격 확인";
  if (values.every((v) => typeof v === "number")) {
    const numbers = values as number[];
    const known = numbers.filter((p) => p > 0);
    if (known.length === 0) return "미정";
    const min = Math.min(...known);
    const max = Math.max(...known);
    const text =
      min === max ? formatCurrency(min, currency) : `${formatCurrency(min, currency)} ~ ${formatCurrency(max, currency)}`;
    return known.length === numbers.length ? text : `${text} / 일부 미정`;
  }
  return values.slice(0, 2).join(", ");
}

// ==========================================================
// 한국어 조사 (받침에 맞춰 자동 선택)
// ==========================================================

/** 마지막 글자에 받침이 있는지 ("마라톤" → true, "대회" → false, "2026" → true(육)) */
export function hasBatchim(word: string): boolean {
  const last = word.trim().replace(/[)\]」』"'.\s]+$/, "").slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(last)) return "013678".includes(last); // 영·일·삼·육·칠·팔
  if (/[a-z]/i.test(last)) return /[lmn]/i.test(last); // RUN(런), TRAIL(일) 등
  return false;
}

/** josa("마라톤", "은", "는") → "마라톤은" */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  return `${word}${hasBatchim(word) ? withBatchim : withoutBatchim}`;
}

// ==========================================================
// 상세 페이지 SEO 문장 (데이터에 있는 값만 사용 — 지어내는 내용 없음)
// ==========================================================

/** "08:30" → "오전 8시 30분" */
function formatKoreanTime(time: string): string {
  const [h, mm] = time.split(":").map(Number);
  if (Number.isNaN(h)) return time;
  const period = h < 12 ? "오전" : "오후";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${hour}시${mm ? ` ${mm}분` : ""}`;
}

/** "경북 경주 보덕동 행정복지센터" / "미국 하와이 호놀룰루" */
function formatPlace(m: Marathon): string {
  const area = isDomestic(m)
    ? m.location.region
    : [m.location.country, m.location.region].filter(Boolean).join(" ");
  return [area, m.location.venue].filter(Boolean).join(" ");
}

/** 검색 결과 제목: "2026 제33회 경주 벚꽃 마라톤대회 일정·접수" (이름에 연도가 없으면 앞에 붙여요) */
export function buildMarathonTitle(m: Marathon): string {
  const year = m.event.startDate.slice(0, 4);
  const name = m.name.includes(year) ? m.name : `${year} ${m.name}`;
  return `${name} 일정·접수`;
}

/**
 * 대회 소개 문장 (3~6문장) — 지금은 검색 결과 설명(meta description)을 만들 때만 써요.
 * 화면에는 헤더 설명문과 겹쳐서 넣지 않기로 했어요.
 */
export function buildMarathonSummary(m: Marathon, now: number): string[] {
  const today = getKoreanToday(now);
  const isPast = m.event.startDate < today;
  const status = getRegistrationStatus(m, now);
  const place = formatPlace(m);
  const type = m.info.type ?? "마라톤";
  const sentences: string[] = [];

  // 1) 언제 · 어디서 · 어떤 대회
  const when = `${formatMarathonDate(m.event.startDate)}${m.event.startTime ? ` ${formatKoreanTime(m.event.startTime)}` : ""}`;
  sentences.push(
    `${josa(m.name, "은", "는")} ${when}${place ? `에 ${place}에서` : "에"} ${isPast ? "열린" : "열리는"} ${type} 대회예요.`,
  );
  if (status === "대회취소") sentences.push("이 대회는 취소됐어요.");

  // 2) 종목 · 참가비
  const distances = getMarathonDistances(m.registration.price);
  const price = formatMarathonPrices(m.registration.price, m.registration.currency ?? "KRW");
  const hasPrice = !["가격 확인", "미정"].includes(price);
  if (distances.length > 0) {
    sentences.push(
      `종목은 ${distances.join("·")}${distances.length > 1 ? ` ${distances.length}가지` : ""}이고` +
        (hasPrice ? `, 참가비는 ${josa(price, "이에요", "예요")}.` : `, 참가비는 공식 사이트에서 확인할 수 있어요.`),
    );
  }

  // 3) 규모 · 주최
  const organizer = m.hosts?.organizer;
  const manager = m.hosts?.manager;
  const scale = m.info.scale ? `약 ${m.info.scale.toLocaleString("ko-KR")}명` : null;
  if (scale || organizer) {
    const host = organizer
      ? `${josa(organizer, "이", "가")} 주최${manager && manager !== organizer ? `하고 ${josa(manager, "이", "가")} 주관` : ""}해요`
      : null;
    sentences.push(
      scale && host
        ? `${scale}이 참가${isPast ? "한" : "하는"} 규모로, ${host}.`
        : scale
          ? `${scale}이 참가${isPast ? "한" : "하는"} 규모예요.`
          : `${host}.`,
    );
  }

  // 4) 접수 (앞으로 열리는 대회만)
  if (!isPast && status !== "대회취소") {
    const { startDate, startTime, endDate } = m.registration;
    if (status === "접수중") {
      sentences.push(
        endDate ? `지금 접수 중이며 ${formatMarathonDate(endDate)}에 마감돼요.` : "지금 선착순으로 접수 중이에요.",
      );
    } else if (status === "접수예정" && startDate) {
      sentences.push(
        `접수는 ${formatMarathonDate(startDate)}${startTime ? ` ${formatKoreanTime(startTime)}` : ""}에 시작해요.`,
      );
    } else if (status === "접수미정") {
      sentences.push("아직 접수 일정은 발표되지 않았어요.");
    } else if (status === "접수마감") {
      sentences.push("접수는 마감됐어요.");
    }
  }

  // 5) 당일 일정 (하루 일정표가 있을 때만)
  const schedule = Object.entries(m.event.schedule ?? {}).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && /^\d{1,2}:\d{2}$/.test(entry[0]),
  );
  // 일정표에는 대회 전 일정(집결·출발)만 있는 경우가 많아서, 확실한 "첫 일정 시각"만 써요.
  if (schedule.length >= 2) {
    sentences.push(
      `대회 당일 일정은 ${formatKoreanTime(schedule[0][0])}부터 시작${isPast ? "됐어요" : "돼요"}.`,
    );
  }

  // 6) 기념품 (짧은 목록일 때만)
  const souvenir = m.info.souvenir?.trim();
  if (souvenir && souvenir.length <= 60) {
    sentences.push(`참가 기념품은 ${josa(souvenir, "이에요", "예요")}.`);
  }

  return sentences;
}

/** 검색 결과 설명 (155자 이내): 핵심 정보를 앞에, 대회 소개를 뒤에 */
export function buildMarathonMetaDescription(m: Marathon, now: number): string {
  // 제목에 이미 대회 이름이 있으니, 설명은 날짜부터 시작해요. ("○○는 2026년 …" → "2026년 …")
  const [first = "", ...rest] = buildMarathonSummary(m, now);
  const facts = [first.replace(josa(m.name, "은", "는") + " ", ""), ...rest.slice(0, 3)].join(" ");
  const text = m.description ? `${facts} ${m.description}` : facts;
  return text.length > 155 ? `${text.slice(0, 154)}…` : text;
}

// ==========================================================
// 화면 전달용 데이터
// 브라우저에서 동작하는 컴포넌트(필터 등)는 이 파일을 직접 import하면 안 돼요.
// (JSON 데이터 전체가 브라우저로 내려가요) → 서버에서 toListData()로 바꿔서 넘기세요.
// 타입만 쓰는 건 괜찮아요: import type { MarathonListData } from "@/lib/marathons"
// ==========================================================
export type MarathonListData = {
  slug: string;
  name: string;
  startDate: string; // "2026-12-05"
  weekday: string; // "토"
  type: string; // "마라톤" | "트레일러닝"
  region: string; // 국내: 시·도 / 해외: 나라
  overseas: boolean; // 해외 대회
  site: string | null; // 공식 사이트 (없으면 접수 페이지)
  venue: string | null;
  scale: number | null;
  cancelled: boolean;
  status?: RegistrationStatus; // 시간에 따라 바뀌는 값이라 캐시하는 화면에서만 넣어요
  additional?: boolean; // 지금 상태(접수중·접수예정)가 추가 접수 일정 때문이면 true → 배지 "추가접수"·"추가접수예정"
  dday?: string; // "D-3" / "오늘 개최"
  openingDday?: string; // 접수예정이면 접수 시작까지 "D-3" / "D-DAY" (대회일정 목록 배지 옆)
  sideLabel?: string; // 오른쪽 작은 글씨를 바꿀 때 ("마감 D-3", "접수 D-5") — 없으면 dday
  // 카드 보기용 (runzoa.com 카드와 같은 정보)
  eventDateLabel: string; // "2026년 12월 5일(토)"
  registrationStartLabel: string; // "2026년 11월 1일(일)" / "-"
  registrationOpenLabel?: string; // 접수 시작 "2026년 12월 28일(월) 10:00" (추가접수 포함) — 접수예정 목록에서 규모 대신
  distances: string[]; // ["HALF", "10KM", "5KM"]
  priceLabel: string; // "30,000원 ~ 50,000원"
};

/**
 * 목록용 종목: 같은 거리의 일반 종목이 있으면 "5KM(학생부)", "5KM 학생부", "5KM_학생" 같은 변형은 빼요.
 * (예: HALF, 10KM, 5KM, 5KM(학생부) → HALF, 10KM, 5KM / 일반 3KM가 없으면 "3KM(학생)"은 남겨요)
 * 상세 페이지 참가비 표에는 모두 그대로 나와요.
 */
function hideDistanceVariants(distances: string[]): string[] {
  const plain = new Set(distances.map((d) => d.replace(/\s+/g, "").toUpperCase()));
  return distances.filter((d) => {
    const base = d.match(/^(\d+(?:\.\d+)?\s*KM|HALF|FULL)(?=[\s(_])/i)?.[1];
    return !base || !plain.has(base.replace(/\s+/g, "").toUpperCase());
  });
}

export function toListData(m: Marathon, now?: number): MarathonListData {
  return {
    slug: m.slug,
    name: m.name,
    startDate: m.event.startDate,
    weekday: getWeekday(m.event.startDate),
    type: m.info.type ?? "마라톤",
    region: getRegionLabel(m),
    overseas: !isDomestic(m),
    site: m.event.site || m.registration.site || null,
    venue: m.location.venue,
    scale: m.info.scale,
    cancelled: isCancelled(m),
    eventDateLabel: formatMarathonDate(m.event.startDate),
    registrationStartLabel: formatMarathonDate(m.registration.startDate),
    // 데이터마다 10km · 10KM, Half · HALF가 섞여 있어서 대문자로 맞춰요.
    distances: hideDistanceVariants([
      ...new Set(
        getMarathonDistances(m.registration.price).map((d) =>
          d.replace(/(?<=\d\s*)km|^(half|full)$/gi, (unit) => unit.toUpperCase()),
        ),
      ),
    ]),
    priceLabel: formatMarathonPrices(m.registration.price, m.registration.currency ?? "KRW"),
    ...(now !== undefined && {
      status: getRegistrationStatus(m, now),
      additional: ["접수중", "접수예정"].includes(getAdditionalRegistrationStatus(m, now) ?? ""),
      dday: getEventDdayLabel(m, now),
      openingDday: getOpeningDday(m, now),
      registrationOpenLabel: getRegistrationOpenLabel(m, now),
    }),
  };
}

/** 아직 열리지 않은 대회 (취소 제외, 개최일 순) */
export function getUpcomingMarathons(now: number): Marathon[] {
  const today = getKoreanToday(now);
  return getRunningMarathons().filter(
    (m) => m.event.startDate >= today && !isCancelled(m),
  );
}

function countBy<T>(list: T[], key: (item: T) => string): Map<string, number> {
  const map = new Map<string, number>();
  for (const item of list) {
    const k = key(item);
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return map;
}
