"use server";

import { checkAdmin } from "@/lib/auth/admin";
import {
  SHARED_KINDS,
  type SharedCalendarStatus,
  type SharedKind,
  type SyncResult,
  clearSharedEvents,
  disconnectSharedAccount,
  getSharedCalendarStatus,
  setSharedCalendarId,
  syncSharedCalendar,
} from "@/lib/naver/shared-calendar";

// 네이버 공유 캘린더 관리 (/admin/naver-calendar)
// ⚠️ 주소만 알면 누구나 부를 수 있어서, 모든 함수가 맨 먼저 checkAdmin()으로 권한을 확인해요.

type Result<T> = { ok: true; data: T } | { ok: false; message: string };

const NO_PERMISSION = { ok: false, message: "관리자 권한을 확인하지 못했습니다. 다시 로그인해 주세요." } as const;

export async function getNaverCalendarStatus(): Promise<Result<SharedCalendarStatus>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  try {
    return { ok: true, data: await getSharedCalendarStatus(Date.now()) };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "상태를 불러오지 못했어요. DB 테이블(sql/supabase-naver-shared-calendar.sql)을 확인해 주세요." };
  }
}

export async function syncNaverCalendarNow(): Promise<Result<SyncResult>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  try {
    return { ok: true, data: await syncSharedCalendar(Date.now()) };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "일정을 넣지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

export async function disconnectNaverCalendar(): Promise<Result<null>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  try {
    await disconnectSharedAccount();
    return { ok: true, data: null };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "연결을 해제하지 못했어요." };
  }
}

const isKind = (kind: string): kind is SharedKind => SHARED_KINDS.includes(kind as SharedKind);

export async function saveNaverCalendarId(
  kind: SharedKind,
  calendarId: string,
): Promise<Result<null>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  const id = calendarId.trim();
  if (!isKind(kind) || !id || id.length > 200 || id === "defaultCalendarId") {
    return { ok: false, message: "공유 캘린더의 ID를 입력해 주세요." };
  }
  try {
    await setSharedCalendarId(kind, id);
    return { ok: true, data: null };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "캘린더 ID를 저장하지 못했어요. SQL(sql/supabase-naver-shared-calendar.sql)을 실행했는지 확인해 주세요.",
    };
  }
}

export async function clearNaverCalendarRecords(kind: SharedKind): Promise<Result<null>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  if (!isKind(kind)) return { ok: false, message: "캘린더 종류를 확인해 주세요." };
  try {
    await clearSharedEvents(kind);
    return { ok: true, data: null };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "기록을 지우지 못했어요." };
  }
}
