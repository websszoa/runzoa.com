import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// 구글·카카오·네이버 공통: 로그인 직후 처리
// 1) 탈퇴한 계정이면 로그아웃  2) 방문 횟수 +1  3) 원래 보던 페이지로 이동

export async function finishLogin(
  supabase: SupabaseClient,
  user: User,
  { origin, next }: { origin: string; next: string },
): Promise<NextResponse> {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_deleted, visit_count")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    // 탈퇴 여부를 확인할 수 없으므로 로그인 상태로 두지 않아요.
    console.error("프로필 확인 실패:", profileError.message);
    await supabase.auth.signOut({ scope: "local" });
    return redirectWithAuthError(origin, "profile_failed");
  }

  if (profile?.is_deleted) {
    await supabase.auth.signOut();
    return redirectWithAuthError(origin, "deleted");
  }

  // 방문 횟수는 부가 정보라 실패해도 로그인은 계속해요.
  const { error: visitError } = await supabase.rpc("increment_visit_count");
  if (visitError) console.error("방문 횟수 기록 실패:", visitError.message);

  const isFirstLogin = !profile || profile.visit_count === 0;
  const destination = new URL(next, origin);
  destination.searchParams.set("login", isFirstLogin ? "welcome" : "success");
  return NextResponse.redirect(destination);
}

export function redirectWithAuthError(origin: string, reason: string): NextResponse {
  const destination = new URL("/", origin);
  destination.searchParams.set("authError", reason);
  return NextResponse.redirect(destination);
}
