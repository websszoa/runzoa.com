import "server-only";

// 네이버 로그인 API (토큰 발급 · 프로필 조회)

export type NaverToken = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string | null;
};

export type NaverProfile = {
  id: string;
  email?: string;
  name?: string;
  nickname?: string;
  profile_image?: string;
};

export async function exchangeNaverToken(code: string, state: string): Promise<NaverToken> {
  const response = await fetch("https://nid.naver.com/oauth2.0/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.NAVER_CLIENT_ID ?? "",
      client_secret: process.env.NAVER_CLIENT_SECRET ?? "",
      code,
      state,
    }),
    cache: "no-store",
  });
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: string;
    error?: string;
  };

  if (!response.ok || !data.access_token) {
    throw new Error(`네이버 토큰 발급 실패: ${data.error ?? response.status}`);
  }

  const expiresIn = Number(data.expires_in ?? 0);
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null,
  };
}

export async function getNaverProfile(accessToken: string): Promise<NaverProfile> {
  const response = await fetch("https://openapi.naver.com/v1/nid/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  const data = (await response.json()) as {
    resultcode?: string;
    message?: string;
    response?: NaverProfile;
  };

  if (!response.ok || data.resultcode !== "00" || !data.response?.id) {
    throw new Error(`네이버 프로필 조회 실패: ${data.message ?? response.status}`);
  }
  return data.response;
}
