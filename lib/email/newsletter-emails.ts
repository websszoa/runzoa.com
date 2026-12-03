import "server-only";

import { APP_EMAIL, APP_NAME } from "@/lib/constants";
import { emailLayout, infoTable } from "@/lib/email/email-layout";
import { formatKoreanDateTime } from "@/lib/email/format-date";
import { sendEmail } from "@/lib/email/send-email";
import { unsubscribeHeaders, unsubscribeLink } from "@/lib/email/unsubscribe";
import type { NewsletterSource, NewsletterValues } from "@/lib/newsletter";

// 뉴스레터 구독 메일 2통: 관리자 알림 + 구독자에게 보내는 수신동의 처리 결과
// 구독은 이미 DB에 저장된 뒤라서, 메일이 실패해도 기록만 남겨요.
export async function sendNewsletterEmails(
  data: NewsletterValues,
  source: NewsletterSource,
  newsletterId: string,
) {
  const subscribedAt = formatKoreanDateTime();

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
    // 법에서 정한 처리 결과 안내라서 홍보 문구나 사이트로 가는 버튼을 넣으면 안 돼요.
    sendEmail({
      to: data.email,
      replyTo: APP_EMAIL,
      headers: unsubscribeHeaders(newsletterId),
      subject: `[${APP_NAME}] 뉴스레터 수신동의가 처리되었습니다`,
      html: emailLayout({
        eyebrow: "RUNZOA NEWSLETTER",
        title: "뉴스레터 구독이 완료되었습니다",
        description: `요청하신 ${APP_NAME} 광고성 정보(뉴스레터) 수신동의가 정상적으로 처리되었음을 안내드립니다.`,
        content:
          infoTable([
            ["보낸 곳", APP_NAME],
            ["이메일", data.email],
            ["동의 일시", subscribedAt],
            ["처리 결과", "수신동의 완료"],
          ]) +
          unsubscribeLink(newsletterId),
        footer: "수신동의 처리 결과를 알려드리기 위해 발송된 메일입니다.",
      }),
    }),
  ]);

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`뉴스레터 메일 발송 실패 (${index === 0 ? "관리자" : "구독자"}):`, result.reason);
    }
  });
}
