import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  ADMIN_PAGE_SIZE,
  type AdminAlert,
  type AdminContact,
  type AdminData,
  type AdminListData,
  type AdminListItems,
  type AdminListName,
  type AdminMarathon,
  type AdminMember,
  type AdminSubscriber,
} from "@/lib/admin";
import { getProviderLabel } from "@/lib/auth/profile";
import {
  getKoreanToday,
  getRegionLabel,
  getRegistrationStatus,
  getRunningMarathons,
  type Marathon,
  searchMarathons,
} from "@/lib/marathons";
import {
  type AlertRace,
  getAlertOverview,
  getTotalAlertsSent,
} from "@/lib/toss/registration-alerts";

// 관리자 페이지 조회 (app/admin/data에서만 사용)
// ⚠️ 여기서는 권한을 확인하지 않아요. checkAdmin()이 돌려준 supabase만 넘겨주세요.

const CONTACT_COLUMNS =
  "id, name, user_email, type, title, related_url, content, status, reply, replied_at, created_at";
const MEMBER_COLUMNS =
  "id, full_name, email, avatar_url, signup_provider, role, visit_count, is_deleted, created_at";
const SUBSCRIBER_COLUMNS =
  "id, email, age, acquisition_source, content_preference, subscription_source, agree_ads, status, created_at, unsubscribed_at";

const RECENT_COUNT = 5;

type ListQuery = { q: string; filter: string; page: number };

// ==========================================================
// 목록 (검색 + 필터 + 페이지)
// ==========================================================

export async function getAdminList(
  supabase: SupabaseClient,
  list: AdminListName,
  query: ListQuery,
): Promise<AdminListData> {
  if (list === "marathons") return getMarathonList(query);
  if (list === "alerts") return getAlertList(query);

  const { table, columns, searchIn, toItem } = {
    contacts: {
      table: "contacts",
      columns: CONTACT_COLUMNS,
      searchIn: ["title", "name", "user_email", "content"],
      toItem: toContact,
    },
    members: {
      table: "profiles",
      columns: MEMBER_COLUMNS,
      searchIn: ["full_name", "email"],
      toItem: toMember,
    },
    newsletter: {
      table: "newsletters",
      columns: SUBSCRIBER_COLUMNS,
      searchIn: ["email", "content_preference"],
      toItem: toSubscriber,
    },
  }[list];

  let request = supabase.from(table).select(columns, { count: "exact" });
  if (list === "members") {
    if (query.filter !== "전체") request = request.eq("is_deleted", query.filter === "탈퇴");
  } else if (query.filter !== "전체") {
    request = request.eq("status", query.filter);
  }

  // 검색 문법으로 쓰이는 기호는 빼요. (조건을 바꿔치기하지 못하게)
  const keyword = query.q.replace(/[,()"\\%*]/g, " ").trim();
  if (keyword) request = request.or(searchIn.map((c) => `${c}.ilike."%${keyword}%"`).join(","));

  const from = (query.page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await request
    .order("created_at", { ascending: false })
    .order("id") // 같은 시각이어도 순서가 바뀌지 않게
    .range(from, from + ADMIN_PAGE_SIZE - 1);

  // 마지막 페이지의 항목을 모두 지우면 없는 페이지를 요청하게 돼요. → 화면에서 앞 페이지로 이동
  if (error?.code === "PGRST103") return { items: [], total: 0 };
  if (error) throw new Error(error.message);
  const rows = data as unknown as Row[];
  return { items: rows.map((row): AdminListItems[AdminListName] => toItem(row)), total: count ?? 0 };
}

function getMarathonList({ q, filter, page }: ListQuery): AdminListData<"marathons"> {
  const now = Date.now();
  const matched = filterMarathons(q ? searchMarathons(q) : getRunningMarathons(), filter, now);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  return {
    items: matched.slice(from, from + ADMIN_PAGE_SIZE).map((m) => toMarathon(m, now)),
    total: matched.length,
  };
}

// 토스 알림 표는 서버 전용이라 본인 권한이 아닌 서버 키로 읽어요. (대회별 개수만 내보내요)
async function getAlertList({ q, filter, page }: ListQuery): Promise<AdminListData<"alerts">> {
  const now = Date.now();
  const { races } = await getAlertOverview(now);
  const keyword = q.toLowerCase();
  const matched = filterAlerts(races, filter)
    .map((item) => toAlert(item, now))
    .filter((item) => item.name.toLowerCase().includes(keyword));
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  return { items: matched.slice(from, from + ADMIN_PAGE_SIZE), total: matched.length };
}

function filterAlerts(races: AlertRace[], filter: string): AlertRace[] {
  if (filter === "전체") return races;
  return races.filter((r) => r.tomorrowSent + r.todaySent > 0 === (filter === "발송함"));
}

/** 지난 대회는 최근 순, 나머지는 개최일이 가까운 순 */
function filterMarathons(list: readonly Marathon[], filter: string, now: number): Marathon[] {
  const today = getKoreanToday(now);
  if (filter === "지난 대회") return list.filter((m) => m.event.startDate < today).reverse();

  const upcoming = list.filter((m) => m.event.startDate >= today);
  if (filter === "예정 대회") return upcoming;
  return upcoming.filter((m) => getRegistrationStatus(m, now) === filter);
}

// ==========================================================
// 대시보드와 왼쪽 목록
// ==========================================================

export async function getAdminSummary(
  supabase: SupabaseClient,
): Promise<Omit<AdminData, "fullName" | "avatarUrl" | "email" | "provider">> {
  const now = Date.now();
  const monthStart = `${getKoreanToday(now).slice(0, 7)}-01T00:00:00+09:00`;

  // 행을 가져오지 않고 개수만 세요.
  const count = async (table: string, column?: string, values?: (string | boolean)[]) => {
    const request = supabase.from(table).select("id", { count: "exact", head: true });
    return getCount(await (column && values ? request.in(column, values) : request));
  };
  // 로그인 방식별 활동 회원 (탈퇴 제외)
  const countActive = async (providers: string[]) =>
    getCount(
      await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("is_deleted", false)
        .in("signup_provider", providers),
    );
  const recent = async (table: string, columns: string) => {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("created_at", { ascending: false })
      .limit(RECENT_COUNT);
    if (error) throw new Error(error.message);
    return data as unknown as Row[];
  };

  const [
    waiting,
    processing,
    completed,
    members,
    withdrawn,
    newMembers,
    google,
    kakao,
    naver,
    subscribed,
    unsubscribed,
    waitingContacts,
    recentMembers,
    recentSubscribers,
    alerts,
    alertsSent,
  ] = await Promise.all([
    count("contacts", "status", ["대기중"]),
    count("contacts", "status", ["처리중"]),
    count("contacts", "status", ["처리완료"]),
    count("profiles"),
    count("profiles", "is_deleted", [true]),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStart)
      .then(getCount),
    countActive(["google"]),
    countActive(["kakao"]),
    countActive(["naver", "custom:naver"]),
    count("newsletters", "status", ["구독중"]),
    count("newsletters", "status", ["구독취소"]),
    supabase
      .from("contacts")
      .select(CONTACT_COLUMNS)
      .neq("status", "처리완료")
      .order("created_at")
      .limit(RECENT_COUNT)
      .then(({ data, error }) => {
        if (error) throw new Error(error.message);
        return data as Row[];
      }),
    recent("profiles", MEMBER_COLUMNS),
    recent("newsletters", SUBSCRIBER_COLUMNS),
    getAlertOverview(now),
    getTotalAlertsSent(),
  ]);

  const marathons = getRunningMarathons();
  const countMarathons = (filter: string) => filterMarathons(marathons, filter, now).length;

  return {
    counts: {
      contacts: {
        전체: waiting + processing + completed,
        대기중: waiting,
        처리중: processing,
        처리완료: completed,
      },
      members: { 전체: members, 활동: members - withdrawn, 탈퇴: withdrawn },
      newsletter: {
        전체: subscribed + unsubscribed,
        구독중: subscribed,
        구독취소: unsubscribed,
      },
      marathons: {
        "예정 대회": countMarathons("예정 대회"),
        접수중: countMarathons("접수중"),
        접수예정: countMarathons("접수예정"),
        접수미정: countMarathons("접수미정"),
        "지난 대회": countMarathons("지난 대회"),
      },
      alerts: {
        전체: alerts.races.length,
        "발송 전": filterAlerts(alerts.races, "발송 전").length,
        발송함: filterAlerts(alerts.races, "발송함").length,
      },
    },
    alertTotals: { people: alerts.people, requests: alerts.requests, sent: alertsSent },
    newMembersThisMonth: newMembers,
    providers: [
      { label: "구글", count: google },
      { label: "카카오", count: kakao },
      { label: "네이버", count: naver },
    ],
    waitingContacts: waitingContacts.map(toContact),
    recentMembers: recentMembers.map(toMember),
    recentSubscribers: recentSubscribers.map(toSubscriber),
  };
}

function getCount({ count, error }: { count: number | null; error: { message: string } | null }) {
  if (error || count === null) throw new Error(error?.message || "개수를 세지 못했습니다.");
  return count;
}

// ==========================================================
// DB 행 → 화면에 보여줄 모양
// ==========================================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase 타입을 만들지 않아서 여기서만 풀어 써요
type Row = Record<string, any>;

const toContact = (row: Row): AdminContact => ({
  id: row.id,
  name: row.name,
  email: row.user_email,
  type: row.type,
  title: row.title,
  relatedUrl: row.related_url,
  content: row.content,
  status: row.status,
  reply: row.reply,
  repliedAt: row.replied_at,
  createdAt: row.created_at,
});

const toMember = (row: Row): AdminMember => ({
  id: row.id,
  fullName: row.full_name?.trim() || "이름 없음",
  email: row.email,
  avatarUrl: row.avatar_url?.replace(/^http:\/\//, "https://") ?? null,
  provider: getProviderLabel(row.signup_provider),
  isAdmin: row.role === "admin",
  isDeleted: row.is_deleted,
  visitCount: row.visit_count,
  createdAt: row.created_at,
});

const toSubscriber = (row: Row): AdminSubscriber => ({
  id: row.id,
  email: row.email,
  age: row.age,
  channel: row.acquisition_source,
  preference: row.content_preference,
  source: row.subscription_source,
  agreeAds: row.agree_ads,
  status: row.status,
  createdAt: row.created_at,
  cancelledAt: row.unsubscribed_at,
});

const toMarathon = (m: Marathon, now: number): AdminMarathon => ({
  slug: m.slug,
  name: m.name,
  type: m.info.type,
  date: m.event.startDate,
  place: [getRegionLabel(m), m.location.venue].filter(Boolean).join(" · "),
  status: getRegistrationStatus(m, now),
});

const toAlert = ({ race, ...item }: AlertRace, now: number): AdminAlert => ({
  ...item,
  name: race?.name ?? item.slug,
  status: race ? getRegistrationStatus(race, now) : null,
});
