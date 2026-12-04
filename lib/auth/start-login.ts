import { getSafeNext } from "@/lib/auth/redirect";

// 로그인 시작 (브라우저 전용 · 로그인 창과 톡캘린더 배너에서 사용)
// 구글·카카오는 Supabase로, 네이버는 /auth/naver/start로 로그인해요.

export type LoginProvider = "google" | "kakao" | "naver";

export async function startLogin(
  provider: LoginProvider,
  {
    next: nextPath = `${window.location.pathname}${window.location.search}`,
    forceLogin = true, // 이전에 로그인한 기록이 있어도 카카오 로그인 화면을 항상 보여줘요.
  }: { next?: string; forceLogin?: boolean } = {},
) {
  const { origin } = window.location;
  const next = getSafeNext(nextPath, origin);

  if (provider === "naver") {
    // 페이지가 아니라 서버 주소(Route Handler)라서 router.push 대신 직접 이동해요.
    const startUrl = new URL("/auth/naver/start", origin);
    startUrl.searchParams.set("next", next);
    window.location.assign(startUrl);
    return;
  }

  const { createClient } = await import("@/lib/supabase/client");
  const redirectTo = new URL(`/auth/callback/${provider}`, origin);
  redirectTo.searchParams.set("next", next);

  const { error } = await createClient().auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: redirectTo.toString(),
      ...(provider === "google"
        ? { scopes: "openid email profile", queryParams: { prompt: "consent select_account" } }
        : {
            scopes: "profile_nickname profile_image account_email",
            ...(forceLogin && { queryParams: { prompt: "login" } }),
          }),
    },
  });
  if (error) throw error;
}
