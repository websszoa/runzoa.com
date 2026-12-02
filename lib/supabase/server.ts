import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버용 Supabase (로그인 콜백 같은 Route Handler에서 사용)
// ⚠️ 쿠키를 읽기 때문에 layout이나 일반 페이지에서 쓰면 정적 페이지가 깨져요.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}
