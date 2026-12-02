import "server-only";

import { APP_EMAIL, APP_SITE_URL } from "@/lib/constants";
import { emailButton, emailLayout, infoTable } from "@/lib/email/email-layout";
import { formatKoreanDateTime } from "@/lib/email/format-date";
import { sendEmail } from "@/lib/email/send-email";
import type { NewsletterSource, NewsletterValues } from "@/lib/newsletter";

// 뉴스레터 구독 메일 2통: 관리자 알림 + 구독자 환영 메일
// 구독은 이미 DB에 저장된 뒤라서, 메일이 실패해도 기록만 남겨요.
export async function sendNewsletterEmails(data: NewsletterValues, source: NewsletterSource) {
  const subscribedAt = formatKoreanDateTime();
  const unsubscribeUrl = `mailto:${APP_EMAIL}?subject=${encodeURIComponent("[런조아] 뉴스레터 구독 취소 요청")}`;

  const results = await Promise.allSettled([
    sendEmail({
      to: APP_EMAIL,
      subject: `[런조아] 신규 뉴스레터 구독 - ${data.email}`,
      html: emailLayout({
        eyebrow: "ADMIN · NEWSLETTER",
        title: "새로운 뉴스레터 구독자입니다 💌",
        description: "신규 구독 정보를 확인해 주세요.",
        accent: "#2563eb",
        content: infoTable([
          ["이메일", data.email],
          ["나이대", data.age],
          ["알게 된 경로", data.channel],
          ["받고 싶은 정보", data.preference || "-"],
          ["구독 위치", source],
          ["구독 일시", subscribedAt],
        ]),
        footer: "런조아 관리자에게 자동 발송된 메일입니다.",
      }),
    }),
    sendEmail({
      to: data.email,
      replyTo: APP_EMAIL,
      subject: "[런조아] 뉴스레터 구독을 환영합니다!",
      html: emailLayout({
        eyebrow: "RUNZOA NEWSLETTER",
        title: "뉴스레터 구독이 완료됐어요!",
        description: "새로운 대회와 접수 소식을 정성껏 모아 보내드릴게요.",
        content:
          `<p style="margin:0 0 20px;font-size:14px;line-height:1.8;color:#374151">대회 일정, 접수 오픈, 놓치기 아쉬운 러닝 소식을 필요한 만큼 가볍게 전해드립니다.</p>` +
          infoTable([
            ["이메일", data.email],
            ["구독 일시", subscribedAt],
          ]) +
          emailButton("런조아 둘러보기", APP_SITE_URL) +
          `<p style="margin:18px 0 0;text-align:center;font-size:12px;color:#9ca3af"><a href="${unsubscribeUrl}" style="color:#6b7280">구독 취소 요청</a></p>`,
        footer: "뉴스레터 구독 신청을 완료하여 발송된 메일입니다.",
      }),
    }),
  ]);

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`뉴스레터 메일 발송 실패 (${index === 0 ? "관리자" : "구독자"}):`, result.reason);
    }
  });
}
