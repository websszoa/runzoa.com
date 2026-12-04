import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { createKakaoEvent, finishEvent, reserveEvent } from "@/lib/kakao/calendar";
import { buildKakaoEvent, describeKakaoEvent, getCalendarSchedule } from "@/lib/kakao/event";
import { deleteConnection, getAccessToken } from "@/lib/kakao/oauth";
import { type CalendarProgress, type CalendarStatus, calendarKey } from "@/lib/kakao/types";
import { getKoreanToday, getMarathonBySlug, isCancelled } from "@/lib/marathons";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 톡캘린더 (로그인한 본인 것만 · 캐시에 남지 않게 no-store)
// GET: 연결 상태와 추가한 일정 · POST: 일정 추가 · DELETE: 연결 해제

const NO_STORE = { "Cache-Control": "private, no-store" };
const fail = (status: 400 | 401 | 403 | 500) =>
  NextResponse.json(null, { status, headers: NO_STORE });

async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

/** 다른 사이트에서 몰래 보낸 요청을 막아요. */
const isSameOrigin = (request: NextRequest) =>
  request.headers.get("origin") === request.nextUrl.origin;

export async function GET() {
  const userId = await getUserId();
  if (!userId) return fail(401);

  const admin = createAdminClient();
  const [connection, events] = await Promise.all([
    admin.from("kakao_connections").select("user_id").eq("user_id", userId).maybeSingle(),
    admin
      .from("calendar_events")
      .select("marathon_slug, event_kind")
      .eq("user_id", userId)
      .eq("provider", "kakao")
      .eq("status", "created")
      .gte("event_end_date", getKoreanToday(Date.now())),
  ]);
  const error = connection.error ?? events.error;
  if (error) {
    console.error("톡캘린더 상태 조회 실패:", error.message);
    return fail(500);
  }

  const data: CalendarStatus = {
    connected: connection.data !== null,
    added: (events.data ?? []).map((e) => calendarKey(e.marathon_slug, e.event_kind)),
  };
  return NextResponse.json(data, { headers: NO_STORE });
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403);
  const userId = await getUserId();
  if (!userId) return fail(401);

  try {
    await deleteConnection(createAdminClient(), userId);
    return NextResponse.json(null, { headers: NO_STORE });
  } catch (error) {
    console.error(error);
    return fail(500);
  }
}

const requestSchema = z.object({
  slug: z.string().min(1).max(200),
  kind: z.enum(["race", "registration"]),
});

// 지금 어느 단계인지 화면에 정확히 보여주려고, 단계가 바뀔 때마다 한 줄씩(JSON) 보내요.
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403);
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400);

  // 로그인 확인은 쿠키를 새로 쓸 수 있어서 응답을 보내기 전에 끝내요.
  const userId = await getUserId();
  if (!userId) return fail(401);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (progress: CalendarProgress) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(progress)}\n`));
        } catch {
          // 화면을 닫아도 저장은 끝까지 해요.
        }
      };
      try {
        send(await addEvent(userId, body.data, send));
      } catch (error) {
        console.error("톡캘린더 추가 실패:", error);
        send({ type: "error", message: "추가하지 못했어요. 잠시 후 다시 시도해 주세요." });
      }
      try {
        controller.close();
      } catch {
        // 이미 닫힌 화면
      }
    },
  });
  return new Response(stream, {
    headers: { ...NO_STORE, "Content-Type": "application/x-ndjson", "X-Accel-Buffering": "no" },
  });
}

async function addEvent(
  userId: string,
  { slug, kind }: z.infer<typeof requestSchema>,
  send: (progress: CalendarProgress) => void,
): Promise<CalendarProgress> {
  const now = Date.now();
  const marathon = getMarathonBySlug(slug);
  const event = marathon && buildKakaoEvent(marathon, kind, now);
  const startDate = marathon && getCalendarSchedule(marathon, kind, now).startDate;
  if (!marathon || !event || !startDate || isCancelled(marathon)) {
    return { type: "error", message: "추가할 수 있는 일정이 없어요." };
  }
  if (startDate < getKoreanToday(now)) {
    return { type: "error", message: "이미 지난 일정이에요." };
  }

  send({ type: "step", step: "connection" });
  const admin = createAdminClient();
  const accessToken = await getAccessToken(admin, userId);
  if (!accessToken) {
    await deleteConnection(admin, userId);
    return {
      type: "error",
      message: "톡캘린더 연결이 끊겼어요. 다시 연결해 주세요.",
      reconnect: true,
    };
  }

  const reservation = await reserveEvent(admin, {
    userId,
    slug,
    name: marathon.name,
    kind,
    startDate,
    endDate: startDate, // 시작하는 날 하루만 넣어요
    location: marathon.location.venue || marathon.location.address || null,
  });
  const saved = describeKakaoEvent(marathon, kind, event, now);
  if (reservation.status === "exists") return { type: "done", alreadyAdded: true, saved };
  if (reservation.status !== "reserved") {
    return {
      type: "error",
      message: "방금 보낸 요청을 확인하고 있어요. 톡캘린더에 추가됐는지 먼저 확인해 주세요.",
    };
  }

  send({ type: "step", step: "saving" });
  const result = await createKakaoEvent(accessToken, event);
  await finishEvent(admin, reservation.id, result);
  // 톡캘린더 동의가 없거나 끊긴 연결은 지워서, 새로고침해도 다시 연결하라고 안내해요.
  if (!result.success && result.reconnect) await deleteConnection(admin, userId);
  return result.success
    ? { type: "done", alreadyAdded: false, saved }
    : { type: "error", message: result.message, reconnect: result.reconnect };
}
