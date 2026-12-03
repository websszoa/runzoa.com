import type { User } from "@supabase/supabase-js";

// 회원 정보를 화면에 보여줄 모양으로 바꿔요. (브라우저·서버 공용)

export type AuthProfile = {
  fullName: string;
  avatarUrl: string | null;
  visitCount: number | null;
  isAdmin: boolean; // 메뉴 표시용 (권한은 서버에서 다시 확인해요)
};

export function toProfile(
  user: User,
  row?: {
    full_name: string | null;
    avatar_url: string | null;
    visit_count: number | null;
    role: string | null;
  } | null,
): AuthProfile {
  const meta = user.user_metadata;
  const avatarUrl: string | null = row?.avatar_url || meta.avatar_url || meta.picture || null;

  return {
    fullName: row?.full_name || meta.full_name || meta.name || "러너",
    // 카카오 프로필 사진은 http 주소로 오는 경우가 있어요.
    avatarUrl: avatarUrl?.replace(/^http:\/\//, "https://") ?? null,
    visitCount: row?.visit_count ?? null,
    isAdmin: row?.role === "admin",
  };
}

export function getProviderLabel(provider: unknown): string {
  if (provider === "google") return "구글";
  if (provider === "kakao") return "카카오";
  // 네이버는 Supabase에 "custom:naver"로 저장돼요.
  if (provider === "custom:naver" || provider === "naver") return "네이버";
  return "소셜 로그인";
}
