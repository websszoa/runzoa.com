"use server";

import { after } from "next/server";
import { z } from "zod";

import { CONTACT_LABELS, type ContactLabel } from "@/lib/contact";
import { contactFormSchema, type ContactFormValues } from "@/lib/contact-schema";
import { sendContactEmails } from "@/lib/email/contact-emails";
import { createClient } from "@/lib/supabase/server";

// 문의 접수: 입력값 다시 검사 → DB 저장(submit_contact) → 메일 발송
// 비회원도 보낼 수 있고, 로그인한 회원이면 회원 계정과 연결돼요.

export async function submitContact(
  values: ContactFormValues,
  label: ContactLabel,
): Promise<{ success: boolean }> {
  const form = contactFormSchema.safeParse(values);
  const type = z.enum(CONTACT_LABELS).safeParse(label);
  if (!form.success || !type.success) return { success: false };

  const data = form.data;
  const supabase = await createClient();
  const { data: contactId, error } = await supabase.rpc("submit_contact", {
    contact_name: data.name,
    contact_email: data.email,
    contact_type: type.data,
    contact_title: data.subject,
    contact_content: data.content,
    contact_related_url: data.relatedUrl || null,
    privacy_agreed: data.privacyConsent,
  });

  if (error || !contactId) {
    console.error("문의 저장 실패:", error?.message);
    return { success: false };
  }

  // 메일은 응답을 보낸 뒤에 발송해서, 작성자가 기다리지 않아요.
  after(() => sendContactEmails(type.data, data));
  return { success: true };
}
