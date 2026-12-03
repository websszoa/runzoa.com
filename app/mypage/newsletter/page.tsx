import type { Metadata } from "next";

import { MyPageNewsletter } from "@/components/mypage/mypage-newsletter";
import { MyPageGate } from "@/components/mypage/mypage-shell";

export const metadata: Metadata = {
  title: "뉴스레터 · 마이페이지",
  robots: { index: false, follow: false }, // 회원 전용이라 색인하지 않아요
};

export default function MyPageNewsletterRoute() {
  return (
    <MyPageGate>
      <MyPageNewsletter />
    </MyPageGate>
  );
}
