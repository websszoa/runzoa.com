import { NextResponse, type NextRequest } from "next/server";

import { checkAdmin } from "@/lib/auth/admin";
import { exchangeNaverToken, getNaverProfile } from "@/lib/auth/naver";
import { saveSharedAccount } from "@/lib/naver/shared-calendar";

// 네이버 공유 캘린더 연결 콜백 (관리자만): 전용 계정의 토큰을 저장하고 관리자 화면으로 돌아가요.
// 런조아 로그인(관리자 계정)은 그대로예요. 네이버 계정은 캘린더에 일정을 넣는 데만 써요.

const STATE_COOKIE = "naver_shared_calendar_state";

export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const result = await connect(request);

  const response = NextResponse.redirect(
    new URL(`/admin/naver-calendar?result=${result}`, origin),
  );
  response.cookies.delete({ name: STATE_COOKIE, path: "/admin/naver-calendar" });
  if (searchParams.get("error")) console.warn("네이버 공유 캘린더 연결 취소:", searchParams.get("error"));
  return response;
}

async function connect(request: NextRequest): Promise<"connected" | "cancelled" | "failed"> {
  const { searchParams } = request.nextUrl;
  const state = searchParams.get("state");
  if (!state || state !== request.cookies.get(STATE_COOKIE)?.value) return "failed";

  const code = searchParams.get("code");
  if (!code) return "cancelled";

  const admin = await checkAdmin();
  if (admin.status !== 200) return "failed";

  try {
    const token = await exchangeNaverToken(code, state);
    const profile = await getNaverProfile(token.accessToken);
    await saveSharedAccount(token, profile);
    return "connected";
  } catch (error) {
    console.error("네이버 공유 캘린더 연결 실패:", error instanceof Error ? error.message : error);
    return "failed";
  }
}
