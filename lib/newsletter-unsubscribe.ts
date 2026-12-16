import "server-only";

import { after } from "next/server";
import { z } from "zod";

import { syncContactQuietly } from "@/lib/email/newsletter-contacts";
import { createAdminClient } from "@/lib/supabase/admin";

// 뉴스레터 구독 취소 (마이페이지 · 메일 링크 · 메일 앱의 "구독 취소" 버튼이 같이 써요)
// 행은 지우지 않고 status를 "구독취소"로 바꿔요. 다시 구독하면 같은 행이 "구독중"으로 돌아와요.
// 취소한 지 1년이 지난 행은 DB가 매일 자동으로 지워요. (sql/supabase-newsletter-cleanup.sql)
// newsletters는 관리자만 수정할 수 있어서 관리자 키를 써요.
// 취소되면 Resend 받는 사람 목록에서도 수신 거부로 바꿔요. (lib/email/newsletter-contacts.ts)

/** 메일 링크에 들어가는 구독자 고유번호 (newsletters.id) */
export const newsletterIdSchema = z.guid();

type CancelResult = {
  email: string;
  cancelledAt: string;
  changed: boolean; // 이번에 취소됐으면 true, 이미 취소된 상태였으면 false
};

/** 구독 정보가 없으면 null, DB 오류면 에러를 던져요. */
export async function cancelSubscription(
  column: "id" | "email",
  value: string,
): Promise<CancelResult | null> {
  const supabase = createAdminClient();

  const updated = await supabase
    .from("newsletters")
    .update({ status: "구독취소", unsubscribed_at: new Date().toISOString() })
    .eq(column, value)
    .eq("status", "구독중")
    .select("email, unsubscribed_at")
    .maybeSingle();
  if (updated.error) throw new Error(updated.error.message);
  if (updated.data) {
    const email = updated.data.email;
    after(() => syncContactQuietly(email, false));
    return { email: updated.data.email, cancelledAt: updated.data.unsubscribed_at, changed: true };
  }

  // 바뀐 게 없으면 이미 취소했거나 없는 구독이에요.
  const existing = await supabase
    .from("newsletters")
    .select("email, unsubscribed_at")
    .eq(column, value)
    .eq("status", "구독취소")
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (!existing.data) return null;
  return { email: existing.data.email, cancelledAt: existing.data.unsubscribed_at, changed: false };
}
