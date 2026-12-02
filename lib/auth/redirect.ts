// 로그인 후 돌아갈 주소 처리 (브라우저·서버 공용)

/** 로그인 결과를 알려주는 쿼리 (components/auth/auth-status-toast.tsx에서 읽고 지워요) */
export const AUTH_RESULT_PARAMS = ["login", "authError"] as const;

/**
 * 우리 사이트 안의 주소만 허용해요. 외부 주소면 홈("/")으로 보내요.
 * "//evil.com"이나 "/\evil.com" 같은 우회도 막기 위해 실제 URL로 해석해서 비교해요.
 */
export function getSafeNext(next: string | null | undefined, origin: string): string {
  if (!next?.startsWith("/")) return "/";

  try {
    const url = new URL(next, origin);
    if (url.origin !== origin) return "/";
    AUTH_RESULT_PARAMS.forEach((key) => url.searchParams.delete(key));
    const path = `${url.pathname}${url.search}`;
    // "/.//evil.com"처럼 정리된 뒤에 "//"로 시작하는 주소도 막아요.
    return path.startsWith("//") ? "/" : path;
  } catch {
    return "/";
  }
}
