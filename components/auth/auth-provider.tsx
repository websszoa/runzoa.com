"use client";

import { createContext, use, useEffect, useState } from "react";

import { hasLoginCookie } from "@/lib/auth/login-cookie";
import { type AuthProfile, toProfile } from "@/lib/auth/profile";

// 로그인 상태 (헤더에서 사용)
// - 브라우저에서만 읽어요. 서버에서 쿠키를 읽으면 모든 페이지가 정적 페이지가 아니게 돼요.
// - 로그인 쿠키가 있을 때만 Supabase를 불러와서, 비회원에게는 추가 용량이 없어요.
// ⚠️ 화면 표시용이에요. 권한 확인은 반드시 서버(와 RLS)에서 다시 하세요.

const AuthContext = createContext<{ profile: AuthProfile | null }>({ profile: null });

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
            .select("full_name, avatar_url, visit_count, role")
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

  return <AuthContext value={{ profile }}>{children}</AuthContext>;
}
