import "server-only";

import { APP_EMAIL, APP_SITE_URL } from "@/lib/constants";
import type { ContactLabel } from "@/lib/contact";
import type { ContactFormValues } from "@/lib/validation";
import { emailButton, emailLayout, infoTable, messageBox } from "@/lib/email/email-layout";
import { formatKoreanDateTime } from "@/lib/email/format-date";
import { sendEmail } from "@/lib/email/send-email";

// 문의 접수 메일 2통: 관리자 알림 + 작성자 접수 확인
// 문의는 이미 DB에 저장된 뒤라서, 메일이 실패해도 기록만 남겨요.
export async function sendContactEmails(label: ContactLabel, data: ContactFormValues) {
  const submittedAt = formatKoreanDateTime();

  const results = await Promise.allSettled([
    sendEmail({
      to: APP_EMAIL,
      replyTo: data.email, // 관리자가 메일에서 바로 답장할 수 있어요
      subject: `[런조아] ${label} 접수 - ${data.subject}`,
      html: emailLayout({
        eyebrow: "ADMIN · SUPPORT",
        title: `새로운 ${label} 접수 📩`,
        description: "이 메일에 답장하면 작성자에게 바로 전달됩니다.",
        accent: "#f59e0b",
        content:
          infoTable([
            ["유형", label],
            ["이름", data.name],
            ["이메일", data.email],
            ["제목", data.subject],
            ["관련 주소", data.relatedUrl || "-"],
            ["접수 일시", submittedAt],
          ]) + messageBox(data.content),
        footer: "런조아 관리자에게 자동 발송된 메일입니다.",
      }),
    }),
    sendEmail({
      to: data.email,
      replyTo: APP_EMAIL,
      subject: `[런조아] ${label} 접수가 완료되었습니다`,
      html: emailLayout({
        eyebrow: "RUNZOA SUPPORT",
        title: `${data.name}님, 요청이 접수되었습니다!`,
        description: "보내주신 내용을 확인한 뒤 입력한 이메일로 답변드리겠습니다.",
        accent: "#10b981",
        content:
          `<p style="margin:0 0 20px;font-size:14px;line-height:1.8;color:#374151">런조아에 소중한 의견을 남겨주셔서 감사합니다. 접수 내용을 순서대로 꼼꼼히 확인하겠습니다.</p>` +
          infoTable([
            ["유형", label],
            ["제목", data.subject],
            ["접수 일시", submittedAt],
          ]) +
          emailButton("런조아 홈으로", APP_SITE_URL),
        footer: "문의하기 페이지에서 요청을 접수하여 발송된 메일입니다.",
      }),
    }),
  ]);

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`문의 메일 발송 실패 (${index === 0 ? "관리자" : "작성자"}):`, result.reason);
    }
  });
}

/** 관리자 답변 메일. 실패하면 관리자 화면에 알려주도록 에러를 그대로 던져요. */
export async function sendContactReplyEmail(contact: {
  name: string;
  email: string;
  type: string;
  title: string;
  reply: string;
}) {
  await sendEmail({
    to: contact.email,
    replyTo: APP_EMAIL,
    subject: `[런조아] 문의 답변 - ${contact.title}`,
    html: emailLayout({
      eyebrow: "RUNZOA SUPPORT",
      title: `${contact.name}님, 문의하신 내용에 답변드립니다!`,
      description: "런조아에 남겨주신 문의를 확인하고 답변을 보내드립니다.",
      content:
        infoTable([
          ["유형", contact.type],
          ["문의 제목", contact.title],
          ["답변 일시", formatKoreanDateTime()],
        ]) +
        messageBox(contact.reply) +
        emailButton("런조아 홈으로", APP_SITE_URL),
      footer: "런조아 관리자가 문의에 답변하여 발송된 메일입니다.",
    }),
  });
}
