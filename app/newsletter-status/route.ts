import { NextResponse } from "next/server";

import { getNewsletterStatus } from "@/lib/newsletter-status";
import { createClient } from "@/lib/supabase/server";

// 로그인한 본인의 뉴스레터 구독 상태 (구독 버튼 옆 문구에서 사용 · 캐시에 남지 않게 no-store)

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json(null, { status: 401, headers: NO_STORE });

  const status = await getNewsletterStatus(user.email?.toLowerCase() ?? null);
  return NextResponse.json({ status }, { headers: NO_STORE });
}
