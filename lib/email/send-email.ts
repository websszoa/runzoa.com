import "server-only";

import { Resend } from "resend";

export const DEFAULT_FROM = "RUNZOA <noreply@runzoa.com>";

/** 메일 보내기 (Resend). 실패하면 에러를 던져요. */
export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
  headers,
}: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string; // 받는 사람이 "답장"을 누르면 가는 주소
  headers?: Record<string, string>;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY가 없습니다.");

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.RESEND_FROM_EMAIL || DEFAULT_FROM,
    to,
    subject,
    html,
    replyTo,
    headers,
  });

  if (error) throw new Error(error.message);
}
