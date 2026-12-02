import { createBrowserClient } from "@supabase/ssr";

// 브라우저용 Supabase (로그인 버튼, 헤더 프로필)
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
