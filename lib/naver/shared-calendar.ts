import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
import { getCalendarDetails } from "@/lib/kakao/event";
import type { NaverProfile, NaverToken } from "@/lib/auth/naver";
import {
  type Marathon,
  getAdditionalRegistrations,
  getKoreanToday,
  getRegistrationStatus,
  getRunningMarathons,
  isDomestic,
} from "@/lib/marathons";
import { createAdminClient } from "@/lib/supabase/admin";

// 네이버 공유 캘린더: 런조아 전용 네이버 계정의 공유 캘린더 2개(관리자 화면에서 ID 지정)에 일정을 넣어요.
//   - 접수 캘린더: 접수 시작일 (일반 접수 · 추가 접수)
//   - 대회 캘린더: 대회일
// 사용자는 그 캘린더의 공유 링크로 한 번만 참여하면, 새로 넣는 대회가 계속 보여요.
// - 연결: /admin/naver-calendar (관리자가 전용 계정으로 한 번 로그인)
// - 넣기: 하루 한 번 자동(vercel.json) + 관리자 페이지의 "지금 넣기" 버튼
// - 네이버 API는 일정 "추가"만 써요. 날짜가 바뀌거나 취소된 대회는 네이버 캘린더에서 직접 고쳐 주세요.

const ACCOUNT_TABLE = "naver_shared_calendar";
const EVENTS_TABLE = "naver_shared_calendar_events";
const CREATE_URL = "https://openapi.naver.com/calendar/createSchedule.json";
const TOKEN_URL = "https://nid.naver.com/oauth2.0/token";
const MAX_PER_RUN = 100; // 한 번에 넣는 최대 개수 (남은 건 다음 실행 때 넣어요)

type Account = {
  naver_id: string;
  naver_email: string | null;
  access_token: string;
  refresh_token: string | null;
  expires_at: string | null;
  last_synced_at: string | null;
  calendar_id: string | null; // 접수 캘린더
  race_calendar_id: string | null; // 대회 캘린더
};

export type SharedKind = "registration" | "race";
export const SHARED_KINDS: readonly SharedKind[] = ["registration", "race"];
const ID_COLUMN = { registration: "calendar_id", race: "race_calendar_id" } as const;

/** 캘린더에 넣을 일정 하나 (접수 시작일 또는 대회일) */
export type SharedTarget = {
  kind: SharedKind;
  slug: string;
  name: string;
  startDate: string;
  startTime: string | null;
  additional: boolean; // 추가 접수
};

export type SharedCalendarStatus = {
  connected: boolean;
  email: string | null;
  lastSyncedAt: string | null;
  calendars: Record<
    SharedKind,
    {
      calendarId: string | null; // 없으면 넣지 않아요
      added: number; // 지금 기준으로 캘린더에 들어가 있는 예정 일정
      uncertain: number; // 응답을 못 받아 확인이 필요한 일정
    }
  >;
  pending: SharedTarget[]; // 아직 안 넣은 일정 (ID를 저장한 캘린더만)
};

export type SyncResult =
  | { status: "not_connected" }
  | { status: "reconnect" }
  | { status: "no_calendar" }
  | { status: "done"; added: number; failed: number; remaining: number; errors: string[] };

// ==========================================================
// 넣을 대상
// ==========================================================

/** 오늘 이후의 국내 대회 일정: 접수 시작일(접수예정 · 추가 접수 예정) + 대회일(취소된 대회 제외) */
export function getSharedTargets(now: number): SharedTarget[] {
  const today = getKoreanToday(now);
  const targets: SharedTarget[] = [];

  for (const m of getRunningMarathons()) {
    if (!isDomestic(m)) continue; // 해외 대회는 넣지 않아요

    if (m.registration.status !== "대회취소" && m.event.startDate >= today) {
      targets.push({
        kind: "race",
        slug: m.slug,
        name: m.name,
        startDate: m.event.startDate,
        startTime: m.event.startTime,
        additional: false,
      });
    }

    const status = getRegistrationStatus(m, now);
    if (status !== "접수예정" && status !== "접수중") continue;

    const schedules = [
      { ...m.registration, additional: false },
      ...getAdditionalRegistrations(m).map((a) => ({ ...a, additional: true })),
    ];
    for (const s of schedules) {
      if (!s.startDate || s.startDate < today) continue;
      targets.push({
        kind: "registration",
        slug: m.slug,
        name: m.name,
        startDate: s.startDate,
        startTime: s.startTime,
        additional: s.additional,
      });
    }
  }
  return targets.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

const keyOf = (t: { kind: string; slug: string; startDate: string }) =>
  `${t.kind}|${t.slug}|${t.startDate}`;

async function getSaved(admin: SupabaseClient, today: string) {
  const { data, error } = await admin
    .from(EVENTS_TABLE)
    .select("kind, race_slug, start_date, status")
    .gte("start_date", today);
  if (error) throw new Error(`공유 캘린더 기록 조회 실패: ${error.message}`);
  return new Map(
    data.map((row) => [
      keyOf({ kind: row.kind, slug: row.race_slug, startDate: row.start_date }),
      { kind: row.kind as SharedKind, status: row.status as string },
    ]),
  );
}

// ==========================================================
// 연결 (전용 계정 토큰)
// ==========================================================

export async function saveSharedAccount(token: NaverToken, profile: NaverProfile) {
  const { error } = await createAdminClient()
    .from(ACCOUNT_TABLE)
    .upsert({
      id: 1,
      naver_id: profile.id,
      naver_email: profile.email ?? null,
      access_token: token.accessToken,
      refresh_token: token.refreshToken,
      expires_at: token.expiresAt,
      updated_at: new Date().toISOString(),
    });
  if (error) throw new Error(`공유 캘린더 계정 저장 실패: ${error.message}`);
}

export async function disconnectSharedAccount() {
  const { error } = await createAdminClient().from(ACCOUNT_TABLE).delete().eq("id", 1);
  if (error) throw new Error(`공유 캘린더 연결 해제 실패: ${error.message}`);
}

/** 일정을 넣을 캘린더 ID 저장 (네이버 캘린더에서 공유 캘린더의 ID를 확인해 넣어요) */
export async function setSharedCalendarId(kind: SharedKind, calendarId: string) {
  const { error } = await createAdminClient()
    .from(ACCOUNT_TABLE)
    .update({ [ID_COLUMN[kind]]: calendarId, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) throw new Error(`공유 캘린더 ID 저장 실패: ${error.message}`);
}

/** 넣은 기록 지우기 → 다음에 넣을 때 그 캘린더의 일정을 다시 넣어요 (캘린더를 바꿨을 때) */
export async function clearSharedEvents(kind: SharedKind) {
  const { error } = await createAdminClient().from(EVENTS_TABLE).delete().eq("kind", kind);
  if (error) throw new Error(`공유 캘린더 기록 삭제 실패: ${error.message}`);
}

async function getAccount(admin: SupabaseClient): Promise<Account | null> {
  const { data, error } = await admin
    .from(ACCOUNT_TABLE)
    .select(
      "naver_id, naver_email, access_token, refresh_token, expires_at, last_synced_at, calendar_id, race_calendar_id",
    )
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`공유 캘린더 계정 조회 실패: ${error.message}`);
  return data;
}

/** 쓸 수 있는 접근 토큰 (만료 1분 전이면 갱신해서 저장해요). 갱신도 안 되면 null → 다시 연결 */
async function getAccessToken(admin: SupabaseClient, account: Account): Promise<string | null> {
  const expiresAt = account.expires_at ? Date.parse(account.expires_at) : 0;
  if (expiresAt > Date.now() + 60_000) return account.access_token;
  if (!account.refresh_token) return null;

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: process.env.NAVER_CLIENT_ID ?? "",
      client_secret: process.env.NAVER_CLIENT_SECRET ?? "",
      refresh_token: account.refresh_token,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  const token = (await response?.json().catch(() => null)) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: string;
  } | null;
  if (!response?.ok || !token?.access_token) return null;

  const expiresIn = Number(token.expires_in ?? 0);
  const { error } = await admin
    .from(ACCOUNT_TABLE)
    .update({
      access_token: token.access_token,
      refresh_token: token.refresh_token ?? account.refresh_token,
      expires_at: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) console.error("공유 캘린더 토큰 저장 실패:", error.message);
  return token.access_token;
}

// ==========================================================
// 상태 · 넣기
// ==========================================================

export async function getSharedCalendarStatus(now: number): Promise<SharedCalendarStatus> {
  const admin = createAdminClient();
  const [account, saved] = await Promise.all([getAccount(admin), getSaved(admin, getKoreanToday(now))]);
  const records = [...saved.values()];
  const calendar = (kind: SharedKind) => ({
    calendarId: account?.[ID_COLUMN[kind]] ?? null,
    added: records.filter((r) => r.kind === kind && r.status === "added").length,
    uncertain: records.filter((r) => r.kind === kind && r.status === "uncertain").length,
  });
  const calendars = { registration: calendar("registration"), race: calendar("race") };

  return {
    connected: account !== null,
    email: account?.naver_email ?? null,
    lastSyncedAt: account?.last_synced_at ?? null,
    calendars,
    pending: getSharedTargets(now).filter(
      (t) => calendars[t.kind].calendarId && !saved.has(keyOf(t)),
    ),
  };
}

export async function syncSharedCalendar(now: number): Promise<SyncResult> {
  const admin = createAdminClient();
  const account = await getAccount(admin);
  if (!account) return { status: "not_connected" };
  // 기본 캘린더(개인 일정)에 잘못 들어가지 않게, ID를 저장한 공유 캘린더에만 넣어요.
  const calendarIds = { registration: account.calendar_id, race: account.race_calendar_id };
  if (!calendarIds.registration && !calendarIds.race) return { status: "no_calendar" };

  const token = await getAccessToken(admin, account);
  if (!token) return { status: "reconnect" };

  const saved = await getSaved(admin, getKoreanToday(now));
  const pending = getSharedTargets(now).filter((t) => calendarIds[t.kind] && !saved.has(keyOf(t)));
  const batch = pending.slice(0, MAX_PER_RUN);
  const errors: string[] = [];
  let added = 0;

  for (const target of batch) {
    const m = getRunningMarathons().find((race) => race.slug === target.slug)!;
    const uid = `runzoa-${target.kind}-${target.slug}-${target.startDate}@runzoa.com`;
    const result = await createSchedule(token, calendarIds[target.kind]!, buildICalendar(m, target, uid));

    if (result === "reconnect") return { status: "reconnect" };
    if (result !== "added" && result !== "uncertain") {
      errors.push(`${target.name}: ${result}`);
      continue;
    }
    // 응답을 못 받은 경우(uncertain)도 기록해서 같은 일정이 두 번 들어가지 않게 해요.
    const { error } = await admin.from(EVENTS_TABLE).insert({
      kind: target.kind,
      race_slug: target.slug,
      start_date: target.startDate,
      ical_uid: uid,
      status: result,
    });
    if (error) errors.push(`${target.name}: 기록 저장 실패 (${error.message})`);
    if (result === "added") added += 1;
  }

  await admin.from(ACCOUNT_TABLE).update({ last_synced_at: new Date().toISOString() }).eq("id", 1);
  return {
    status: "done",
    added,
    failed: errors.length,
    remaining: pending.length - batch.length,
    errors,
  };
}

/** 일정 하나 넣기 → "added" · "uncertain"(응답 없음) · "reconnect"(권한 없음) · 그 밖의 실패 이유 */
async function createSchedule(token: string, calendarId: string, ical: string) {
  let response: Response;
  try {
    response = await fetch(CREATE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      body: new URLSearchParams({ calendarId, scheduleIcalString: ical }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return "uncertain" as const;
  }
  if (response.status === 401 || response.status === 403) return "reconnect" as const;

  const body = (await response.json().catch(() => null)) as {
    result?: string;
    errorMessage?: string;
    message?: string;
  } | null;
  if (response.ok && body?.result === "success") return "added" as const;
  if (response.status >= 500) return "uncertain" as const;
  return body?.errorMessage ?? body?.message ?? `HTTP ${response.status}`;
}

// ==========================================================
// iCalendar (네이버 캘린더 API는 일정을 iCalendar 문자열로 받아요)
// ==========================================================

function buildICalendar(m: Marathon, target: SharedTarget, uid: string): string {
  const isRace = target.kind === "race";
  const title = isRace ? m.name : `${target.additional ? "[추가접수]" : "[접수]"} ${m.name}`;
  const description = [
    ...getCalendarDetails(m, target.kind).map(({ label, value }) => `${label} : ${value}`),
    "",
    "* 일정은 변경될 수 있으니 공식 홈페이지에서 꼭 확인해 주세요.",
    `${APP_NAME}에서 보기 : ${APP_SITE_URL}/marathon/${m.slug}`,
  ].join("\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

  const time = buildTime(m, target);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:RUNZOA",
    "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Seoul",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZNAME:GMT+09:00",
    "TZOFFSETFROM:+0900",
    "TZOFFSETTO:+0900",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    "SEQUENCE:0",
    "CLASS:PUBLIC",
    "TRANSP:TRANSPARENT",
    `UID:${escape(uid)}`,
    ...time,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(description)}`,
    ...(m.location.venue ? [`LOCATION:${escape(m.location.venue)}`] : []),
    `CREATED:${stamp}`,
    `LAST-MODIFIED:${stamp}`,
    `DTSTAMP:${stamp}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

const escape = (value: string) =>
  value.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");

/**
 * 일정 시간
 * - 접수: 시각이 있으면 그 시각부터 1시간, 없으면 종일
 * - 대회: 여러 날 열리면 첫날~마지막 날 종일, 하루면 시작~끝 시각(끝을 모르면 4시간, 자정 전까지), 시각이 없으면 종일
 */
function buildTime(m: Marathon, target: SharedTarget): string[] {
  const allDay = (start: string, last: string) => [
    `DTSTART;VALUE=DATE:${compact(start)}`,
    `DTEND;VALUE=DATE:${compact(addMinutes(last, "00:00", 24 * 60).slice(0, 10))}`,
  ];
  const { startDate, startTime } = target;
  if (target.kind === "race" && m.event.endDate && m.event.endDate > startDate) {
    return allDay(startDate, m.event.endDate);
  }
  if (!startTime) return allDay(startDate, startDate);

  const start = `${startDate}T${startTime}`;
  const dayEnd = `${startDate}T23:59`;
  const end =
    target.kind === "registration"
      ? addMinutes(startDate, startTime, 60)
      : m.event.endTime && `${startDate}T${m.event.endTime}` > start
        ? `${startDate}T${m.event.endTime}`
        : [addMinutes(startDate, startTime, 4 * 60), dayEnd].sort()[0];
  return [`DTSTART;TZID=Asia/Seoul:${compact(start)}00`, `DTEND;TZID=Asia/Seoul:${compact(end)}00`];
}

/** "2027-03-02T09:30" → "20270302T0930" (뒤에 초 "00"을 붙여 써요) */
const compact = (value: string) => value.replace(/[-:]/g, "");

/** "2027-03-02" + "23:30" + 60분 → "2027-03-03T00:30" */
function addMinutes(date: string, time: string, minutes: number): string {
  return new Date(Date.parse(`${date}T${time}:00Z`) + minutes * 60_000).toISOString().slice(0, 16);
}
