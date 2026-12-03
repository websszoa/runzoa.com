import type { Metadata } from "next";

import { MyPageProfile } from "@/components/mypage/mypage-profile";
import { MyPageGate } from "@/components/mypage/mypage-shell";

export const metadata: Metadata = {
  title: "마이페이지",
  robots: { index: false, follow: false }, // 회원 전용이라 색인하지 않아요
};

export default function MyPageRoute() {
  return (
    <MyPageGate>
      <MyPageProfile />
    </MyPageGate>
  );
}
