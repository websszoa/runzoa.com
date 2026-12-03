"use client";

import { Mail, MessageCircle, UserRound, UserRoundX } from "lucide-react";

import {
  MemberGate,
  type MemberMenuItem,
  MemberShell,
  useMemberData,
} from "@/components/member/member-shell";
import type { MyPageData } from "@/lib/mypage";

// 마이페이지 왼쪽 목록 (틀은 components/member/member-shell.tsx)

const MENU: MemberMenuItem<MyPageData>[] = [
  { href: "/mypage", label: "내 정보", icon: UserRound },
  {
    href: "/mypage/contacts",
    label: "문의 내역",
    icon: MessageCircle,
    getBadge: (data) => `${data.contactCount}건`,
  },
  {
    href: "/mypage/newsletter",
    label: "뉴스레터",
    icon: Mail,
    getBadge: (data) => data.newsletter,
  },
  { href: "/mypage/withdrawal", label: "회원 탈퇴", icon: UserRoundX },
];

export const useMyPage = () => useMemberData<MyPageData>();

export function MyPageShell({ children }: { children: React.ReactNode }) {
  return (
    <MemberShell dataUrl="/mypage/data" menuLabel="마이페이지 메뉴" menu={MENU}>
      {children}
    </MemberShell>
  );
}

export function MyPageGate({ children }: { children: React.ReactNode }) {
  return (
    <MemberGate guestDescription="로그인하면 내 정보와 문의 내역을 확인할 수 있어요.">
      {children}
    </MemberGate>
  );
}
