import "server-only";

import {
  type Marathon,
  getAdditionalRegistrations,
  getAllMarathons,
  getKoreanToday,
  getRegistrationStatus,
} from "@/lib/marathons";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTossMessage } from "@/lib/toss/api";

// 토스 미니앱의 대회 접수 알림 (신청 저장 · 전날/당일 발송)
// 보낼 때마다 data/*.json의 접수일을 다시 확인해서, 일정이 바뀌면 바뀐 날짜로 보내요.

const TABLE = "toss_registration_alerts";
// 날짜별 발송 수 (신청 정보가 지워져도 남아요). sql/supabase-toss-alert-stats.sql
const STATS_FUNCTION = "add_toss_alert_stats";
const BATCH_SIZE = 200;
const CONCURRENCY = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

// 앱인토스 콘솔 → 푸시알림에 등록한 발송 코드 (변수: 문구의 raceName, 눌렀을 때 열리는 대회 상세 주소의 slug)
// 미니앱은 같은 알림동의문을 쓰는 예전 코드(-detail 없음)로 동의를 받으니, 콘솔에서 예전 캠페인도 지우지 마세요.
const ALERTS = {
  tomorrow: {
    templateSetCode: "runzoa-registration-tomorrow-detail",
    sentColumn: "tomorrow_sent_for",
    daysBefore: 1,
  },
  today: {
    templateSetCode: "runzoa-registration-today-detail",
    sentColumn: "today_sent_for",
    daysBefore: 0,
  },
} as const;

export type AlertKind = keyof typeof ALERTS;

export function isAlertKind(value: string): value is AlertKind {
  return Object.hasOwn(ALERTS, value);
}

/** 일반 접수와 추가 접수의 시작일 */
function getStartDates(m: Marathon): string[] {
  return [m.registration.startDate, ...getAdditionalRegistrations(m).map((a) => a.startDate)].filter(
    (date): date is string => Boolean(date),
  );
}

/** 접수가 취소·마감·미정이 아니고, 해당 날짜에 접수를 시작하는지 */
function opensOn(m: Marathon, date: string, now: number): boolean {
  const status = getRegistrationStatus(m, now);
  return (status === "접수예정" || status === "접수중") && getStartDates(m).includes(date);
}

/** 알림을 신청할 수 있는 대회인지 (접수 시작일이 내일 이후) */
export function canSubscribe(slug: string, now: number): boolean {
  const race = getAllMarathons().find((m) => m.slug === slug);
  if (!race || getRegistrationStatus(race, now) !== "접수예정") return false;
  const today = getKoreanToday(now);
  return getStartDates(race).some((date) => date > today);
}

export async function subscribe(anonKey: string, slug: string): Promise<void> {
  const { error } = await createAdminClient()
    .from(TABLE)
    .upsert(
      { anon_key: anonKey, race_slug: slug },
      { onConflict: "anon_key,race_slug", ignoreDuplicates: true },
    );
  if (error) throw error;
}

export async function unsubscribe(anonKey: string, slug: string): Promise<void> {
  const { error } = await createAdminClient()
    .from(TABLE)
    .delete()
    .eq("anon_key", anonKey)
    .eq("race_slug", slug);
  if (error) throw error;
}

export type AlertRace = {
  slug: string;
  race: Marathon | undefined; // 대회 데이터에서 빠졌으면 undefined
  openDate: string | null; // 알림 기준이 되는 접수 시작일
  subscribers: number;
  tomorrowSent: number;
  todaySent: number;
};

/** 대회별 신청자 수와 발송 수 (관리자 페이지용 · 익명 키는 밖으로 내보내지 않아요) */
export async function getAlertOverview(
  now: number,
): Promise<{ people: number; requests: number; races: AlertRace[] }> {
  const db = createAdminClient();
  const today = getKoreanToday(now);
  const marathons = new Map(getAllMarathons().map((m) => [m.slug, m]));
  const people = new Set<string>();
  const races = new Map<string, AlertRace>();
  let requests = 0;

  // Supabase는 한 번에 가져오는 행 수가 정해져 있어서 끝까지 나눠 읽어요.
  while (true) {
    const { data: rows, error } = await db
      .from(TABLE)
      .select("anon_key, race_slug, tomorrow_sent_for, today_sent_for")
      .order("anon_key")
      .order("race_slug")
      .range(requests, requests + 999);
    if (error) throw error;
    if (rows.length === 0) break;
    requests += rows.length;

    for (const row of rows) {
      people.add(row.anon_key);
      let item = races.get(row.race_slug);
      if (!item) {
        const race = marathons.get(row.race_slug);
        const dates = race ? getStartDates(race).sort() : [];
        item = {
          slug: row.race_slug,
          race,
          openDate: dates.find((date) => date >= today) ?? dates.at(-1) ?? null,
          subscribers: 0,
          tomorrowSent: 0,
          todaySent: 0,
        };
        races.set(row.race_slug, item);
      }
      item.subscribers += 1;
      // 접수일이 바뀌기 전에 보낸 알림은 세지 않아요. (바뀐 날짜로 다시 보내요)
      if (item.openDate && row.tomorrow_sent_for === item.openDate) item.tomorrowSent += 1;
      if (item.openDate && row.today_sent_for === item.openDate) item.todaySent += 1;
    }
  }

  return {
    people: people.size,
    requests,
    // 접수 시작일이 가까운 순, 같은 날이면 신청자가 많은 순
    races: [...races.values()].sort(
      (a, b) =>
        (a.openDate ?? "9999").localeCompare(b.openDate ?? "9999") ||
        b.subscribers - a.subscribers ||
        a.slug.localeCompare(b.slug),
    ),
  };
}

/** 내일(tomorrow) 또는 오늘(today) 접수를 시작하는 대회의 신청자에게 푸시를 보내요. */
export async function sendRegistrationAlerts(kind: AlertKind, now: number) {
  const { templateSetCode, sentColumn, daysBefore } = ALERTS[kind];
  const date = getKoreanToday(now + daysBefore * DAY_MS);
  const races = getAllMarathons().filter((m) => opensOn(m, date, now));
  const db = createAdminClient();
  const notSent = `${sentColumn}.is.null,${sentColumn}.neq.${date}`;

  let sent = 0;
  let failed = 0;

  for (const race of races) {
    const failedKeys: string[] = [];

    while (true) {
      const { data: rows, error } = await db
        .from(TABLE)
        .select("anon_key")
        .eq("race_slug", race.slug)
        .or(notSent)
        .limit(BATCH_SIZE);
      if (error) throw error;
      if (rows.length === 0) break;

      // 보내기 전에 먼저 "보냄"으로 표시해요. 예약 작업이 겹쳐 실행돼도 한 번만 가요.
      const { data: claimed, error: claimError } = await db
        .from(TABLE)
        .update({ [sentColumn]: date })
        .eq("race_slug", race.slug)
        .in("anon_key", rows.map((row) => row.anon_key))
        .or(notSent)
        .select("anon_key");
      if (claimError) throw claimError;

      for (let i = 0; i < claimed.length; i += CONCURRENCY) {
        await Promise.all(
          claimed.slice(i, i + CONCURRENCY).map(async ({ anon_key }) => {
            try {
              await sendTossMessage(anon_key, templateSetCode, {
                raceName: race.name,
                slug: race.slug,
              });
              sent += 1;
            } catch (error) {
              failedKeys.push(anon_key);
              console.error(`토스 접수 알림 발송 실패 (${kind}, ${race.slug}):`, error);
            }
          }),
        );
      }
    }

    // 실패한 사람은 표시를 지워서, 같은 날 다시 실행하면 그 사람에게만 보내요.
    failed += failedKeys.length;
    for (let i = 0; i < failedKeys.length; i += BATCH_SIZE) {
      const { error } = await db
        .from(TABLE)
        .update({ [sentColumn]: null })
        .eq("race_slug", race.slug)
        .in("anon_key", failedKeys.slice(i, i + BATCH_SIZE));
      if (error) throw error;
    }
  }

  // 발송 통계에 더해요. 통계를 못 남겨도 발송 결과에는 영향이 없어요.
  if (sent > 0) {
    const { error } = await db.rpc(STATS_FUNCTION, {
      p_sent_on: getKoreanToday(now),
      p_kind: kind,
      p_count: sent,
    });
    if (error) console.error(`토스 알림 발송 통계 저장 실패 (${kind}, ${sent}건):`, error.message);
  }

  return { date, races: races.length, sent, failed };
}

/** 지금까지 보낸 토스 접수 알림 수 (전날 + 당일). 통계 테이블이 없으면 null */
export async function getTotalAlertsSent(): Promise<number | null> {
  const { data, error } = await createAdminClient()
    .from("toss_alert_stats")
    .select("tomorrow_sent, today_sent");
  if (error) return null;
  return data.reduce((sum, row) => sum + row.tomorrow_sent + row.today_sent, 0);
}

/** 알림이 끝난 신청 정보를 지워요. (접수 시작일이나 대회일이 지난 대회, 1년이 지난 신청) */
export async function deleteFinishedAlerts(now: number): Promise<void> {
  const today = getKoreanToday(now);
  const finished = getAllMarathons()
    .filter((m) => {
      const dates = getStartDates(m);
      return (
        m.event.startDate < today || (dates.length > 0 && dates.every((date) => date < today))
      );
    })
    .map((m) => m.slug);

  const db = createAdminClient();
  // 주소가 너무 길어지지 않게 나눠서 지워요.
  for (let i = 0; i < finished.length; i += 100) {
    const { error } = await db
      .from(TABLE)
      .delete()
      .in("race_slug", finished.slice(i, i + 100));
    if (error) throw error;
  }

  const { error } = await db
    .from(TABLE)
    .delete()
    .lt("created_at", new Date(now - 365 * DAY_MS).toISOString());
  if (error) throw error;
}
