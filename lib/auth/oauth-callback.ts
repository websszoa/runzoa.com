import "server-only";

import type { NextRequest } from "next/server";

import { finishLogin, redirectWithAuthError } from "@/lib/auth/complete-login";
import { getSafeNext } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";

// 구글·카카오 콜백: Supabase가 준 code를 로그인 세션으로 바꿔요.
export async function handleOAuthCallback(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (!code) {
    // 동의 화면에서 "취소"를 누르면 code 없이 error=access_denied로 돌아와요.
    const cancelled = searchParams.get("error") === "access_denied";
    return redirectWithAuthError(origin, cancelled ? "cancelled" : "missing_code");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("로그인 세션 생성 실패:", error?.message);
    return redirectWithAuthError(origin, "exchange_failed");
  }

  return finishLogin(supabase, data.user, {
    origin,
    next: getSafeNext(searchParams.get("next"), origin),
  });
}
