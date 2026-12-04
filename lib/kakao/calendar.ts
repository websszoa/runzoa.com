import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { buildKakaoEvent } from "@/lib/kakao/event";
import type { CalendarKind } from "@/lib/kakao/types";

// 톡캘린더 일정 만들기 + 중복 방지 (calendar_events 테이블)

const CREATE_EVENT_URL = "https://kapi.kakao.com/v2/api/calendar/create/event";
const TIMEOUT_MS = 15_000;
const PENDING_MS = 120_000; // 이 시간이 지나도 "추가 중"이면 멈춘 요청으로 보고 다시 시도해요.

type CreateResult =
  | { success: true; eventId: string }
  // uncertain: 카카오에 저장됐는지 알 수 없음 (시간 초과 등)
  | { success: false; message: string; reconnect: boolean; uncertain: boolean };

export async function createKakaoEvent(
  accessToken: string,
  event: NonNullable<ReturnType<typeof buildKakaoEvent>>,
): Promise<CreateResult> {
  const uncertain: CreateResult = {
    success: false,
    uncertain: true,
    reconnect: false,
    message: "카카오 응답을 확인하지 못했어요. 톡캘린더에 추가됐는지 먼저 확인해 주세요.",
  };

  try {
    const response = await fetch(CREATE_EVENT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: new URLSearchParams({ calendar_id: "primary", event: JSON.stringify(event) }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await response.json().catch(() => null)) as {
      event_id?: string;
      code?: number;
      msg?: string;
    } | null;

    if (response.ok && data?.event_id) return { success: true, eventId: data.event_id };

    console.error("톡캘린더 일정 추가 실패:", response.status, data?.code, data?.msg);
    if (response.ok || response.status >= 500) return uncertain;

    // 401: 연결이 끊김 · -402: 톡캘린더 동의가 없음
    const reconnect = response.status === 401 || data?.code === -402;
    return {
      success: false,
      uncertain: false,
      reconnect,
      message: reconnect
        ? "톡캘린더 연결이 끊겼어요. 다시 연결해 주세요."
        : data?.code === -501
          ? "카카오톡을 사용하는 계정인지 확인해 주세요."
          : "톡캘린더에 추가하지 못했어요. 잠시 후 다시 시도해 주세요.",
    };
  } catch (error) {
    console.error("톡캘린더 일정 추가 실패:", error);
    return uncertain;
  }
}

/** 같은 일정을 두 번 추가하지 않게 먼저 자리를 잡아요. (회원 + 대회 + 종류마다 한 줄) */
export async function reserveEvent(
  admin: SupabaseClient,
  values: {
    userId: string;
    slug: string;
    name: string;
    kind: CalendarKind;
    startDate: string;
    endDate: string;
    location: string | null;
  },
): Promise<{ status: "reserved"; id: string } | { status: "exists" } | { status: "pending" }> {
  const now = new Date().toISOString();
  const inserted = await admin
    .from("calendar_events")
    .insert({
      user_id: values.userId,
      provider: "kakao",
      marathon_slug: values.slug,
      marathon_name: values.name,
      event_kind: values.kind,
      event_start_date: values.startDate,
      event_end_date: values.endDate,
      event_location: values.location,
      status: "pending",
      updated_at: now,
    })
    .select("id")
    .single();
  if (inserted.data) return { status: "reserved", id: inserted.data.id };
  // 23505: 이미 있는 줄
  if (inserted.error.code !== "23505") {
    throw new Error(`캘린더 일정 예약 실패: ${inserted.error.message}`);
  }

  const { data: existing, error } = await admin
    .from("calendar_events")
    .select("id, status, updated_at")
    .eq("user_id", values.userId)
    .eq("provider", "kakao")
    .eq("marathon_slug", values.slug)
    .eq("event_kind", values.kind)
    .single();
  if (error) throw new Error(`캘린더 일정 조회 실패: ${error.message}`);
  if (existing.status === "created") return { status: "exists" };
  if (
    existing.status === "pending" &&
    Date.parse(existing.updated_at) > Date.now() - PENDING_MS
  ) {
    return { status: "pending" };
  }

  // 실패했던 일정 다시 시도. updated_at까지 같을 때만 바꿔서, 동시에 눌러도 한 번만 성공해요.
  const retried = await admin
    .from("calendar_events")
    .update({ status: "pending", error_message: null, updated_at: now })
    .eq("id", existing.id)
    .eq("updated_at", existing.updated_at)
    .select("id")
    .maybeSingle();
  if (retried.error) throw new Error(`캘린더 일정 재시도 실패: ${retried.error.message}`);
  return retried.data ? { status: "reserved", id: existing.id } : { status: "pending" };
}

export async function finishEvent(admin: SupabaseClient, id: string, result: CreateResult) {
  const { error } = await admin
    .from("calendar_events")
    .update({
      ...(result.success
        ? {
            status: "created",
            external_event_id: result.eventId,
            provider_calendar_id: "primary",
            error_message: null,
          }
        : { status: result.uncertain ? "pending" : "failed", error_message: result.message }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) console.error("캘린더 내역 저장 실패:", error.message);
}
