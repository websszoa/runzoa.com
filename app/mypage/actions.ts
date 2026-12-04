"use server";

import { deleteConnection } from "@/lib/kakao/oauth";
import { WITHDRAWAL_TEXT } from "@/lib/mypage";
import { cancelSubscription } from "@/lib/newsletter-unsubscribe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 회원 탈퇴: 확인 문구 검사 → 로그인 확인 → 탈퇴 표시(withdraw_my_account) → 모든 기기에서 로그아웃
// 데이터를 지우지 않고 profiles.is_deleted를 true로 바꿔요. 같은 계정으로는 다시 로그인할 수 없어요.

export async function withdrawAccount(
  confirmation: string,
): Promise<{ success: true } | { success: false; message: string }> {
  if (typeof confirmation !== "string" || confirmation.trim() !== WITHDRAWAL_TEXT) {
    return { success: false, message: "확인 문구를 정확히 입력해 주세요." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요." };
  }

  const { data: withdrawn, error } = await supabase.rpc("withdraw_my_account");
  if (error || withdrawn !== true) {
    console.error("회원 탈퇴 처리 실패:", error?.message);
    return {
      success: false,
      message: "회원 탈퇴를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  // 톡캘린더 연결 토큰과 추가 내역은 남겨둘 필요가 없어서 지워요. (실패해도 탈퇴는 그대로 진행)
  try {
    const admin = createAdminClient();
    await deleteConnection(admin, user.id);
    const { error: eventsError } = await admin
      .from("calendar_events")
      .delete()
      .eq("user_id", user.id)
      .eq("provider", "kakao");
    if (eventsError) throw eventsError;
  } catch (calendarError) {
    console.error("탈퇴 회원의 톡캘린더 정보 삭제 실패:", calendarError);
  }

  await supabase.auth.signOut();
  return { success: true };
}

// 뉴스레터 구독 취소: 이메일은 브라우저에서 받지 않고, 로그인이 확인된 본인 것만 써요.

export async function unsubscribeNewsletter(): Promise<
  { success: true; cancelledAt: string } | { success: false; message: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return { success: false, message: "로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요." };
  }

  try {
    const result = await cancelSubscription("email", user.email.toLowerCase());
    if (!result) return { success: false, message: "구독 정보를 찾을 수 없습니다." };
    return { success: true, cancelledAt: result.cancelledAt };
  } catch (error) {
    console.error("뉴스레터 구독 취소 실패:", error);
    return { success: false, message: "구독을 취소하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
