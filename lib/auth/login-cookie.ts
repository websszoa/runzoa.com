/** 브라우저에 로그인 쿠키가 있는지 (없으면 Supabase를 불러올 필요가 없어요) */
export function hasLoginCookie(): boolean {
  return /(?:^|;\s*)sb-[^=]+-auth-token/.test(document.cookie);
}
