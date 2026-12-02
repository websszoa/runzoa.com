"use client";

import { createContext, use, useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";

import { hasLoginCookie } from "@/lib/auth/login-cookie";

// 로그인 상태 (헤더에서 사용)
// - 브라우저에서만 읽어요. 서버에서 쿠키를 읽으면 모든 페이지가 정적 페이지가 아니게 돼요.
// - 로그인 쿠키가 있을 때만 Supabase를 불러와서, 비회원에게는 추가 용량이 없어요.
// ⚠️ 화면 표시용이에요. 권한 확인은 반드시 서버(와 RLS)에서 다시 하세요.

export type AuthProfile = {
  fullName: string;
  avatarUrl: string | null;
  visitCount: number | null;
};

const AuthContext = createContext<{
  profile: AuthProfile | null;
  logout: () => Promise<void>;
}>({ profile: null, logout: async () => {} });

export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<AuthProfile | null>(null);

  useEffect(() => {
    if (!hasLoginCookie()) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;

    void (async () => {
      const { createClient } = await import("@/lib/supabase/client");
      if (!active) return;
      const supabase = createClient();
      let userId: string | null = null;

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        const user = session?.user ?? null;
        if (user && user.id === userId) return; // 토큰 갱신은 무시
        userId = user?.id ?? null;
        setProfile(user && toProfile(user));
        if (!user) return;

        // 콜백 안에서 바로 Supabase를 부르면 멈출 수 있어서 다음 차례로 미뤄요.
        setTimeout(async () => {
          const { data: row } = await supabase
            .from("profiles")
            .select("full_name, avatar_url, visit_count")
            .eq("id", user.id)
            .maybeSingle();
          if (active && row && userId === user.id) setProfile(toProfile(user, row));
        }, 0);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    })().catch((error) => console.error("로그인 상태 확인 실패:", error));

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const logout = useCallback(async () => {
    const { createClient } = await import("@/lib/supabase/client");
    // 이 기기에서만 로그아웃해요.
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) {
      toast.error("로그아웃하지 못했습니다. 다시 시도해 주세요.");
      return;
    }
    setProfile(null);
    toast.success("로그아웃되었습니다.");
  }, []);

  return <AuthContext value={{ profile, logout }}>{children}</AuthContext>;
}

function toProfile(
  user: User,
  row?: { full_name: string | null; avatar_url: string | null; visit_count: number | null },
): AuthProfile {
  const meta = user.user_metadata;
  const avatarUrl: string | null = row?.avatar_url || meta.avatar_url || meta.picture || null;

  return {
    fullName: row?.full_name || meta.full_name || meta.name || "러너",
    // 카카오 프로필 사진은 http 주소로 오는 경우가 있어요.
    avatarUrl: avatarUrl?.replace(/^http:\/\//, "https://") ?? null,
    visitCount: row?.visit_count ?? null,
  };
}
