import "server-only";

import type { MyPageData } from "@/lib/mypage";
import { createAdminClient } from "@/lib/supabase/admin";

// 뉴스레터 구독 상태 (마이페이지 · 구독 버튼 옆 문구가 같이 써요)
// newsletters 테이블은 관리자만 읽을 수 있어서 관리자 키로 조회해요.
// ⚠️ 반드시 로그인이 확인된 본인 이메일만 넣으세요.
// 부가 정보라 실패해도 에러를 던지지 않아요.

export async function getNewsletterStatus(
  email: string | null,
): Promise<MyPageData["newsletter"]> {
  if (!email) return "미구독";
  try {
    const { data, error } = await createAdminClient()
      .from("newsletters")
      .select("status")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.status ?? "미구독";
  } catch (error) {
    console.error("뉴스레터 구독 상태 조회 실패:", error);
    return "확인 불가";
  }
}
