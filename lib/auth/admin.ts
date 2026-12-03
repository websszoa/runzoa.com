import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";

import { type AuthProfile, toProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

// 관리자 확인: 관리자 데이터를 읽거나 바꾸는 모든 서버 코드는 맨 먼저 이 함수를 불러야 해요.
// 돌려주는 supabase는 로그인한 본인 권한이라서, DB의 관리자 규칙(RLS)도 한 번 더 검사해요.

type AdminCheck =
  | { status: 200; supabase: SupabaseClient; user: User; profile: AuthProfile }
  | { status: 401 | 403 | 500 };

export async function checkAdmin(): Promise<AdminCheck> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: 401 };

  const { data: row, error } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, visit_count, role, is_deleted")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    console.error("관리자 확인 실패:", error.message);
    return { status: 500 };
  }
  if (!row || row.is_deleted) return { status: 401 };
  if (row.role !== "admin") return { status: 403 };

  return { status: 200, supabase, user, profile: toProfile(user, row) };
}
