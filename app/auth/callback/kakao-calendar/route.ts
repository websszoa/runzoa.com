import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getSafeNext } from "@/lib/auth/redirect";
import {
  KAKAO_CALENDAR_COOKIE,
  KAKAO_CALENDAR_SCOPE,
  exchangeCode,
  saveConnection,
} from "@/lib/kakao/oauth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 톡캘린더 연결 콜백: 카카오가 준 code를 토큰으로 바꿔 저장하고, 보던 페이지로 돌아가요.
// 결과는 ?calendar= 로 알려줘요. (components/calendar/use-kakao-calendar.ts에서 읽고 지워요)

const cookieSchema = z.object({ state: z.string(), next: z.string(), userId: z.string() });

export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl;
  const saved = readCookie(request.cookies.get(KAKAO_CALENDAR_COOKIE)?.value);

  const url = new URL(getSafeNext(saved?.next ?? "/marathon", origin), origin);
  url.searchParams.set("calendar", await connect(request, saved));

  const response = NextResponse.redirect(url);
  response.cookies.delete(KAKAO_CALENDAR_COOKIE);
  return response;
}

async function connect(
  request: NextRequest,
  saved: z.infer<typeof cookieSchema> | null,
): Promise<"connected" | "cancelled" | "consent" | "login" | "failed"> {
  const { origin, searchParams } = request.nextUrl;
  if (!saved || searchParams.get("state") !== saved.state) return "failed";

  const code = searchParams.get("code");
  if (!code) return searchParams.get("error") === "access_denied" ? "cancelled" : "failed";

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    // 그사이 다른 계정으로 로그인했으면 엉뚱한 계정에 연결되지 않게 멈춰요.
    if (user?.id !== saved.userId) return "login";

    const token = await exchangeCode(origin, code);
    // 동의 화면에서 톡캘린더를 선택하지 않고 넘어온 경우
    if (token.scope !== null && !token.scope.split(/[\s,]+/).includes(KAKAO_CALENDAR_SCOPE)) {
      return "consent";
    }
    await saveConnection(createAdminClient(), user.id, token);
    return "connected";
  } catch (error) {
    console.error("톡캘린더 연결 실패:", error instanceof Error ? error.message : error);
    return "failed";
  }
}

function readCookie(value: string | undefined) {
  try {
    return cookieSchema.parse(JSON.parse(value ?? ""));
  } catch {
    return null;
  }
}
