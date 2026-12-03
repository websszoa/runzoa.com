import "server-only";

import { APP_EMAIL, APP_NAME, APP_SITE_URL } from "@/lib/constants";
import { emailLayout, infoTable } from "@/lib/email/email-layout";
import { formatKoreanDateTime } from "@/lib/email/format-date";
import { sendEmail } from "@/lib/email/send-email";

// 뉴스레터 메일에 꼭 들어가야 하는 구독 취소 (한글·영문 표기는 정보통신망법 시행령 별표 6)

/** 메일 본문 아래에 넣는 구독 취소 링크 */
export function unsubscribeLink(newsletterId: string): string {
  const url = `${APP_SITE_URL}/unsubscribe?id=${newsletterId}`;
  return `<p style="margin:18px 0 0;text-align:center;font-size:12px;line-height:1.7;color:#6b7280">메일을 그만 받고 싶다면 <a href="${url}" style="color:#6b7280">수신거부(구독 취소)</a>를 눌러 주세요.<br>To stop receiving these emails, click <a href="${url}" style="color:#6b7280">Unsubscribe</a>.</p>`;
}

/** 지메일 같은 메일 앱이 보낸 사람 옆에 "구독 취소" 버튼을 보여주게 하는 정보 */
export function unsubscribeHeaders(newsletterId: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${APP_SITE_URL}/unsubscribe/one-click?id=${newsletterId}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/** 메일 앱에서 바로 취소하면 결과 화면이 없어서 메일로 알려줘요. (광고 문구를 넣으면 안 돼요) */
export async function sendUnsubscribedEmail(email: string, cancelledAt: string) {
  await sendEmail({
    to: email,
    replyTo: APP_EMAIL,
    subject: `[${APP_NAME}] 뉴스레터 수신거부가 처리되었습니다`,
    html: emailLayout({
      eyebrow: "RUNZOA NEWSLETTER",
      title: "수신거부가 처리되었습니다",
      description: `요청하신 ${APP_NAME} 광고성 정보(뉴스레터) 수신거부가 정상적으로 처리되었음을 안내드립니다.`,
      content: infoTable([
        ["보낸 곳", APP_NAME],
        ["이메일", email],
        ["요청 일시", formatKoreanDateTime(new Date(cancelledAt))],
        ["처리 결과", "수신거부 완료"],
      ]),
      footer: "수신거부 처리 결과를 알려드리기 위해 발송된 메일입니다.",
    }),
  });
}
