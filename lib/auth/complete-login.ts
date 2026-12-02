import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse, after } from "next/server";

import { sendMemberSignupEmails } from "@/lib/email/member-emails";

// 구글·카카오·네이버 공통: 로그인 직후 처리
// 1) 탈퇴한 계정이면 로그아웃  2) 방문 횟수 +1  3) 첫 가입이면 메일 발송  4) 원래 보던 페이지로 이동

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
  const { data: visitCount, error: visitError } = await supabase.rpc("increment_visit_count");
  if (visitError) console.error("방문 횟수 기록 실패:", visitError.message);

  // 방문 횟수가 정확히 1이 된 순간(= 첫 가입)에만 보내서 메일이 두 번 가지 않아요.
  // 로그인을 기다리게 하지 않도록 응답을 보낸 뒤에 발송해요.
  if (visitCount === 1) after(() => sendMemberSignupEmails(user));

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
