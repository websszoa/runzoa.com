import { NextResponse, type NextRequest } from "next/server";

import { redirectWithAuthError } from "@/lib/auth/complete-login";
import { getSafeNext } from "@/lib/auth/redirect";

// 네이버 로그인 시작 (Supabase가 네이버를 기본 지원하지 않아서 직접 처리해요)
// state를 쿠키에 저장해 두고, 콜백에서 같은 값인지 확인해요. (요청 위조 방지)

export async function GET(request: NextRequest) {
  const { origin, protocol, searchParams } = request.nextUrl;
  const clientId = process.env.NAVER_CLIENT_ID;

  if (!clientId || !process.env.NAVER_CLIENT_SECRET) {
    return redirectWithAuthError(origin, "naver_not_configured");
  }

  const state = crypto.randomUUID();
  const authorizeUrl = new URL("https://nid.naver.com/oauth2.0/authorize");
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", `${origin}/auth/callback/naver`);
  authorizeUrl.searchParams.set("state", state);
  // 이전에 로그인한 기록이 있어도 네이버 로그인 화면을 항상 보여줘요.
  authorizeUrl.searchParams.set("auth_type", "reauthenticate");

  const response = NextResponse.redirect(authorizeUrl);
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: protocol === "https:",
    path: "/",
    maxAge: 10 * 60, // 10분
  } as const;
  response.cookies.set("naver_oauth_state", state, cookieOptions);
  response.cookies.set(
    "naver_oauth_next",
    getSafeNext(searchParams.get("next"), origin),
    cookieOptions,
  );
  return response;
}
