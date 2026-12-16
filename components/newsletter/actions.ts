"use server";

import { after } from "next/server";
import { z } from "zod";

import { syncContactQuietly } from "@/lib/email/newsletter-contacts";
import { sendNewsletterEmails } from "@/lib/email/newsletter-emails";
import {
  NEWSLETTER_SOURCES,
  type NewsletterSource,
  newsletterSchema,
  type NewsletterValues,
} from "@/lib/newsletter";
import { createClient } from "@/lib/supabase/server";

// 뉴스레터 구독: 입력값 다시 검사 → DB 저장(subscribe_newsletter) → 메일 발송
// 구독을 취소했던 이메일이면 다시 구독 상태로 바뀌어요.

export async function subscribeNewsletter(
  values: NewsletterValues,
  source: NewsletterSource,
): Promise<{ success: true } | { success: false; message: string }> {
  const form = newsletterSchema.safeParse(values);
  const from = z.enum(NEWSLETTER_SOURCES).safeParse(source);
  if (!form.success || !from.success) {
    return { success: false, message: "입력 내용을 다시 확인해 주세요." };
  }

  const data = form.data;
  const supabase = await createClient();
  const { data: newsletterId, error } = await supabase.rpc("subscribe_newsletter", {
    subscriber_email: data.email,
    subscriber_age: data.age,
    subscriber_acquisition_source: data.channel,
    subscriber_content_preference: data.preference || null,
    subscriber_subscription_source: from.data,
    privacy_agreed: data.privacyConsent,
    ads_agreed: data.adsConsent,
  });

  if (error?.message.includes("already_subscribed")) {
    return { success: false, message: "이미 뉴스레터를 구독 중인 이메일입니다." };
  }
  if (error || !newsletterId) {
    console.error("뉴스레터 구독 저장 실패:", error?.message);
    return {
      success: false,
      message: "구독 정보를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  // 메일 발송과 Resend 받는 사람 목록 추가는 응답을 보낸 뒤에 해요.
  after(() => sendNewsletterEmails(data, from.data, newsletterId));
  after(() => syncContactQuietly(data.email.toLowerCase(), true));
  return { success: true };
}
