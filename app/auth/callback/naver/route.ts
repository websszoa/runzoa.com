import type { NextRequest, NextResponse } from "next/server";

import { finishLogin, redirectWithAuthError } from "@/lib/auth/complete-login";
import {
  type NaverProfile,
  type NaverToken,
  exchangeNaverToken,
  getNaverProfile,
} from "@/lib/auth/naver";
import { getSafeNext } from "@/lib/auth/redirect";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 네이버 로그인 콜백
// 네이버 회원 확인 → 런조아 계정 찾기(없으면 가입) → Supabase 로그인 세션 만들기
// 네이버 아이디와 런조아 계정의 연결은 naver_connections 테이블에 저장해요. (기존 사이트와 같은 테이블)

export async function GET(request: NextRequest) {
  const response = await handleCallback(request);
  response.cookies.delete("naver_oauth_state");
  response.cookies.delete("naver_oauth_next");
  return response;
}

async function handleCallback(request: NextRequest): Promise<NextResponse> {
  const { origin, searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const savedState = request.cookies.get("naver_oauth_state")?.value;

  if (!state || !savedState || state !== savedState) {
    return redirectWithAuthError(origin, "invalid_oauth_state");
  }
  if (!code) {
    const cancelled = searchParams.get("error") === "access_denied";
    return redirectWithAuthError(origin, cancelled ? "cancelled" : "missing_code");
  }

  try {
    const token = await exchangeNaverToken(code, state);
    const profile = await getNaverProfile(token.accessToken);
    const admin = createAdminClient();

    const email = await findLoginEmail(admin, profile);
    if (!email) return redirectWithAuthError(origin, "naver_profile_incomplete");

    const tokenHash = await createLoginToken(admin, email, profile);
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "magiclink",
    });
    if (error || !data.user) {
      throw new Error(`세션 생성 실패: ${error?.message ?? "사용자 없음"}`);
    }

    await saveConnection(admin, data.user.id, profile.id, token);

    return await finishLogin(supabase, data.user, {
      origin,
      next: getSafeNext(request.cookies.get("naver_oauth_next")?.value, origin),
    });
  } catch (error) {
    console.error("네이버 로그인 실패:", error instanceof Error ? error.message : error);
    return redirectWithAuthError(origin, "naver_login_failed");
  }
}

type AdminClient = ReturnType<typeof createAdminClient>;

/** 이미 연결된 네이버 아이디면 그 계정의 이메일, 처음이면 네이버 이메일 */
async function findLoginEmail(
  admin: AdminClient,
  profile: NaverProfile,
): Promise<string | undefined> {
  const { data: connection, error } = await admin
    .from("naver_connections")
    .select("user_id")
    .eq("naver_user_id", profile.id)
    .maybeSingle();
  if (error) throw new Error(`네이버 연결 조회 실패: ${error.message}`);
  if (!connection) return profile.email;

  const { data, error: userError } = await admin.auth.admin.getUserById(connection.user_id);
  if (userError || !data.user?.email) {
    throw new Error(`연결된 회원 조회 실패: ${userError?.message ?? "이메일 없음"}`);
  }
  return data.user.email;
}

/**
 * 일회용 로그인 토큰을 만들어요. (메일은 보내지 않아요)
 * 같은 이메일의 회원이 있으면 그 계정으로, 없으면 새로 가입돼요.
 */
async function createLoginToken(
  admin: AdminClient,
  email: string,
  profile: NaverProfile,
): Promise<string> {
  const fullName = profile.name || profile.nickname || "이름 없음";
  const avatarUrl = profile.profile_image ?? null;
  const metadata = {
    full_name: fullName,
    name: fullName,
    avatar_url: avatarUrl,
    naver_id: profile.id,
    naver_email: profile.email ?? null,
  };

  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { data: metadata },
  });
  if (error || !data.properties?.hashed_token || !data.user) {
    throw new Error(`로그인 토큰 생성 실패: ${error?.message ?? "토큰 없음"}`);
  }

  // 방금 네이버로 가입한 회원: 가입 경로를 "email"에서 "naver"로 바꿔요.
  if (data.user.app_metadata.provider === "email") {
    const { error: updateError } = await admin.auth.admin.updateUserById(data.user.id, {
      app_metadata: { provider: "custom:naver", providers: ["custom:naver"] },
      user_metadata: { ...data.user.user_metadata, ...metadata },
    });
    if (updateError) throw new Error(`회원 정보 저장 실패: ${updateError.message}`);

    const { error: profileError } = await admin
      .from("profiles")
      .update({ full_name: fullName, avatar_url: avatarUrl, signup_provider: "naver" })
      .eq("id", data.user.id);
    if (profileError) console.error("네이버 프로필 저장 실패:", profileError.message);
  }

  return data.properties.hashed_token;
}

async function saveConnection(
  admin: AdminClient,
  userId: string,
  naverUserId: string,
  token: NaverToken,
) {
  const { error } = await admin.from("naver_connections").upsert(
    {
      user_id: userId,
      naver_user_id: naverUserId,
      access_token: token.accessToken,
      refresh_token: token.refreshToken,
      expires_at: token.expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error(`네이버 연결 저장 실패: ${error.message}`);
}
