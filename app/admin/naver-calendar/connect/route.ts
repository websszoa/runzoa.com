import { NextResponse, type NextRequest } from "next/server";

import { checkAdmin } from "@/lib/auth/admin";

// 네이버 공유 캘린더 연결 시작 (관리자만): 런조아 전용 네이버 계정으로 로그인하는 화면으로 보내요.
// 지금 브라우저의 네이버 로그인과 상관없이 항상 로그인 화면을 보여줘서, 전용 계정을 고를 수 있어요.
// ⚠️ 네이버 개발자센터 → 내 애플리케이션 → API 설정에 아래 Callback URL을 추가해 두세요.
//    https://runzoa.com/admin/naver-calendar/callback (개발할 때는 http://localhost:3000/...)

const STATE_COOKIE = "naver_shared_calendar_state";

export async function GET(request: NextRequest) {
  const { origin, protocol } = request.nextUrl;
  const admin = await checkAdmin();
  if (admin.status !== 200) return NextResponse.redirect(new URL("/admin", origin));

  const clientId = process.env.NAVER_CLIENT_ID;
  if (!clientId || !process.env.NAVER_CLIENT_SECRET) {
    return NextResponse.redirect(new URL("/admin/naver-calendar?result=config", origin));
  }

  const state = crypto.randomUUID();
  const url = new URL("https://nid.naver.com/oauth2.0/authorize");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", `${origin}/admin/naver-calendar/callback`);
  url.searchParams.set("state", state);
  url.searchParams.set("auth_type", "reauthenticate");

  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: protocol === "https:",
    path: "/admin/naver-calendar",
    maxAge: 10 * 60, // 10분
  });
  return response;
}
