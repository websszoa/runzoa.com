import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { TossApiError, exchangeAnonKey } from "@/lib/toss/api";
import { canSubscribe, subscribe, unsubscribe } from "@/lib/toss/registration-alerts";

// 토스 미니앱(runzoa-app)이 부르는 주소: 대회 접수 알림 신청 · 취소
// 미니앱은 다른 주소에서 실행되기 때문에 아래 주소만 허용해요. (CORS)
const ALLOWED_ORIGINS = new Set([
  "https://runzoa.apps.tossmini.com", // 실제 서비스
  "https://runzoa.private-apps.tossmini.com", // 콘솔 QR 테스트
  ...(process.env.NODE_ENV === "development" ? ["http://localhost:5173"] : []),
]);

const bodySchema = z.object({
  action: z.enum(["subscribe", "unsubscribe"]),
  code: z.string().min(1).max(2000), // User.createAnonymousKeyAuthCode()의 일회용 코드
  slug: z.string().regex(/^[a-z0-9-]{1,200}$/i),
});

function corsHeaders(request: NextRequest): Record<string, string> {
  const origin = request.headers.get("origin");
  return origin && ALLOWED_ORIGINS.has(origin)
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      }
    : { Vary: "Origin" };
}

export function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request: NextRequest) {
  const reply = (status: number, body: object) =>
    NextResponse.json(body, { status, headers: corsHeaders(request) });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply(400, { error: "INVALID_REQUEST" });
  const { action, code, slug } = parsed.data;

  if (action === "subscribe" && !canSubscribe(slug, Date.now())) {
    return reply(409, { error: "NOT_AVAILABLE" });
  }

  try {
    const anonKey = await exchangeAnonKey(code);
    await (action === "subscribe" ? subscribe(anonKey, slug) : unsubscribe(anonKey, slug));
    return reply(200, { subscribed: action === "subscribe" });
  } catch (error) {
    if (error instanceof TossApiError && error.code === "4011") {
      return reply(401, { error: "INVALID_CODE" });
    }
    console.error("토스 접수 알림 신청 처리 실패:", error);
    return reply(500, { error: "SERVER_ERROR" });
  }
}
