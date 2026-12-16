import type { Metadata } from "next";

import { AdminNewsletterSend } from "@/components/admin/admin-newsletter-send";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "뉴스레터 발송 · 관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

// 이 페이지의 서버 함수 시간 제한. 처음 발송할 때 구독자 전체를 Resend에 올리느라 1~2분 걸려요.
export const maxDuration = 300;

export default function AdminNewsletterSendRoute() {
  return (
    <AdminGate>
      <AdminNewsletterSend />
    </AdminGate>
  );
}
