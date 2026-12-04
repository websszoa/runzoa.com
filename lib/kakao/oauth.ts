import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

// 톡캘린더 권한(talk_calendar) 연결과 토큰 관리
// 런조아 로그인과는 별개예요. 구글·네이버로 로그인한 회원도 계정을 바꾸지 않고 연결할 수 있어요.
// 토큰은 kakao_connections 테이블에 저장하고, 관리자 키로만 읽을 수 있어요.

const TOKEN_URL = "https://kauth.kakao.com/oauth/token";
const TIMEOUT_MS = 10_000;

export const KAKAO_CALENDAR_SCOPE = "talk_calendar";
export const KAKAO_CALENDAR_COOKIE = "kakao_calendar_oauth";

type KakaoToken = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string;
  scope: string | null;
};

// ⚠️ 카카오 콘솔 [앱] → [플랫폼 키] → [REST API 키]에 등록한 주소와 똑같아야 해요. (다르면 KOE006)
const getRedirectUri = (origin: string) => `${origin}/auth/callback/kakao-calendar`;

export function buildAuthorizeUrl(origin: string, state: string): URL {
  const url = new URL("https://kauth.kakao.com/oauth/authorize");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", process.env.KAKAO_CLIENT_ID ?? "");
  url.searchParams.set("redirect_uri", getRedirectUri(origin));
  url.searchParams.set("scope", KAKAO_CALENDAR_SCOPE);
  url.searchParams.set("state", state);
  return url;
}

export function exchangeCode(origin: string, code: string): Promise<KakaoToken> {
  return requestToken({
    grant_type: "authorization_code",
    redirect_uri: getRedirectUri(origin),
    code,
  });
}

class KakaoTokenError extends Error {
  constructor(
    message: string,
    readonly rejected: boolean, // 카카오가 거절함 (연결 해제·만료) → 다시 연결해야 해요
  ) {
    super(message);
  }
}

async function requestToken(params: Record<string, string>): Promise<KakaoToken> {
  const body = new URLSearchParams({ client_id: process.env.KAKAO_CLIENT_ID ?? "", ...params });
  if (process.env.KAKAO_CLIENT_SECRET) body.set("client_secret", process.env.KAKAO_CLIENT_SECRET);

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = (await response.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    error?: string;
    error_code?: string;
  };

  if (!response.ok || !data.access_token) {
    throw new KakaoTokenError(
      `카카오 토큰 발급 실패: ${response.status} ${data.error_code ?? data.error ?? ""}`,
      data.error === "invalid_grant",
    );
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresAt: new Date(Date.now() + Number(data.expires_in ?? 0) * 1000).toISOString(),
    scope: data.scope ?? null,
  };
}

export async function saveConnection(admin: SupabaseClient, userId: string, token: KakaoToken) {
  const { error } = await admin.from("kakao_connections").upsert(
    {
      user_id: userId,
      access_token: token.accessToken,
      refresh_token: token.refreshToken,
      expires_at: token.expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error(`톡캘린더 연결 저장 실패: ${error.message}`);
}

export async function deleteConnection(admin: SupabaseClient, userId: string) {
  const { error } = await admin.from("kakao_connections").delete().eq("user_id", userId);
  if (error) throw new Error(`톡캘린더 연결 삭제 실패: ${error.message}`);
}

/** 쓸 수 있는 토큰. 만료됐으면 새로 받고, 다시 연결해야 하면 null */
export async function getAccessToken(
  admin: SupabaseClient,
  userId: string,
): Promise<string | null> {
  const { data: row, error } = await admin
    .from("kakao_connections")
    .select("access_token, refresh_token, expires_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`톡캘린더 연결 조회 실패: ${error.message}`);
  if (!row) return null;

  // 저장하는 도중에 만료되지 않게 1분 여유를 둬요.
  if (row.expires_at && Date.parse(row.expires_at) > Date.now() + 60_000) return row.access_token;
  if (!row.refresh_token) return null;

  try {
    const token = await requestToken({
      grant_type: "refresh_token",
      refresh_token: row.refresh_token,
    });
    // 갱신 토큰은 만료가 가까울 때만 새로 와요. 없으면 쓰던 것을 그대로 써요.
    await saveConnection(admin, userId, {
      ...token,
      refreshToken: token.refreshToken ?? row.refresh_token,
    });
    return token.accessToken;
  } catch (error) {
    if (error instanceof KakaoTokenError && error.rejected) return null;
    throw error;
  }
}
