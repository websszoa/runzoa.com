"use server";

import { cancelSubscription, newsletterIdSchema } from "@/lib/newsletter-unsubscribe";

// 메일 링크로 들어온 구독 취소 (로그인 없이, 메일에 들어 있는 고유번호로 확인해요)

export async function unsubscribeById(
  id: string,
): Promise<{ success: true; cancelledAt: string } | { success: false; message: string }> {
  const parsed = newsletterIdSchema.safeParse(id);
  if (!parsed.success) return { success: false, message: "구독 정보를 찾을 수 없습니다." };

  try {
    const result = await cancelSubscription("id", parsed.data);
    if (!result) return { success: false, message: "구독 정보를 찾을 수 없습니다." };
    return { success: true, cancelledAt: result.cancelledAt };
  } catch (error) {
    console.error("뉴스레터 구독 취소 실패:", error);
    return { success: false, message: "구독을 취소하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
