import "server-only";

import type { User } from "@supabase/supabase-js";

import { APP_EMAIL, APP_SITE_URL } from "@/lib/constants";
import { emailButton, emailLayout, infoTable } from "@/lib/email/email-layout";
import { formatKoreanDateTime } from "@/lib/email/format-date";
import { sendEmail } from "@/lib/email/send-email";

// 회원가입 메일 2통: 관리자 알림 + 회원 환영 메일 (처음 가입할 때 한 번만)
// 메일이 실패해도 가입과 로그인은 그대로 되고, 기록만 남겨요.
export async function sendMemberSignupEmails(user: User) {
  const name = getUserName(user);
  const email = user.email;
  const provider = getProviderLabel(user.app_metadata.provider);

  const jobs = [
    {
      target: "관리자",
      send: () =>
        sendEmail({
          to: APP_EMAIL,
          subject: `[런조아] 신규 회원 가입 - ${name}`,
          html: emailLayout({
            eyebrow: "ADMIN · NEW MEMBER",
            title: "새로운 회원이 가입했습니다 🎉",
            description: "런조아 신규 회원 정보를 확인해 주세요.",
            content: infoTable([
              ["이름", name],
              ["이메일", email || "-"],
              ["가입 방식", provider],
              ["가입 일시", formatKoreanDateTime()],
            ]),
            footer: "런조아 관리자에게 자동 발송된 메일입니다.",
          }),
        }),
    },
  ];

  if (email) {
    jobs.push({
      target: "회원",
      send: () =>
        sendEmail({
          to: email,
          replyTo: APP_EMAIL,
          subject: `${name}님, 런조아 가입을 환영합니다!`,
          html: emailLayout({
            eyebrow: "WELCOME TO RUNZOA",
            title: `${name}님, 가입을 환영합니다!`,
            description: "새로운 대회와 접수 소식을 런조아에서 편하게 확인하세요.",
            content:
              `<p style="margin:0 0 20px;font-size:14px;line-height:1.8;color:#374151">국내외 마라톤 일정, 접수 정보, 대회 위치까지 러닝에 필요한 정보를 한곳에서 만나보세요.</p>` +
              infoTable([
                ["이메일", email],
                ["가입 방식", provider],
              ]) +
              emailButton("대회 일정 보러 가기", `${APP_SITE_URL}/marathon`),
            footer: "런조아 회원가입을 완료하여 발송된 메일입니다.",
          }),
        }),
    });
  }

  const results = await Promise.allSettled(jobs.map((job) => job.send()));
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`회원가입 메일 발송 실패 (${jobs[index].target}):`, result.reason);
    }
  });
}

function getUserName(user: User): string {
  const { full_name, name, user_name } = user.user_metadata;
  const value = full_name ?? name ?? user_name;
  return (typeof value === "string" && value.replace(/\s+/g, " ").trim()) || "이름 없음";
}

function getProviderLabel(provider: unknown): string {
  if (provider === "google") return "구글";
  if (provider === "kakao") return "카카오";
  // 네이버는 Supabase에 "custom:naver"로 저장돼요.
  if (provider === "custom:naver" || provider === "naver") return "네이버";
  return "소셜 로그인";
}
