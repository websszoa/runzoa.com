import "server-only";

import { createClient } from "@supabase/supabase-js";

// ⚠️ 관리자 키: 모든 데이터에 접근할 수 있어요. 서버 코드에서만 쓰세요.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase 관리자 키 설정이 필요합니다.");
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
