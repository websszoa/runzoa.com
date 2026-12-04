import { NextResponse, type NextRequest } from "next/server";

import { getSafeNext } from "@/lib/auth/redirect";
import { KAKAO_CALENDAR_COOKIE, buildAuthorizeUrl } from "@/lib/kakao/oauth";
import { createClient } from "@/lib/supabase/server";

// 톡캘린더 연결 시작: 로그인한 회원을 카카오 동의 화면으로 보내요.
// 이미 동의한 회원은 동의 화면 없이 바로 돌아와요.

export async function GET(request: NextRequest) {
  const { origin, protocol, searchParams } = request.nextUrl;
  const next = getSafeNext(searchParams.get("next"), origin);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !process.env.KAKAO_CLIENT_ID) {
    const url = new URL(next, origin);
    url.searchParams.set("calendar", user ? "failed" : "login");
    return NextResponse.redirect(url);
  }

  // state를 쿠키에 저장해 두고, 콜백에서 같은 값인지 확인해요. (요청 위조 방지)
  const state = crypto.randomUUID();
  const response = NextResponse.redirect(buildAuthorizeUrl(origin, state));
  response.cookies.set(
    KAKAO_CALENDAR_COOKIE,
    JSON.stringify({ state, next, userId: user.id }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: protocol === "https:",
      path: "/",
      maxAge: 10 * 60, // 10분
    },
  );
  return response;
}
