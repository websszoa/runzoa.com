import type { Metadata } from "next";

import { MyPageWithdrawal } from "@/components/mypage/mypage-withdrawal";
import { MyPageGate } from "@/components/mypage/mypage-shell";

export const metadata: Metadata = {
  title: "회원 탈퇴 · 마이페이지",
  robots: { index: false, follow: false }, // 회원 전용이라 색인하지 않아요
};

export default function MyPageWithdrawalRoute() {
  return (
    <MyPageGate>
      <MyPageWithdrawal />
    </MyPageGate>
  );
}
