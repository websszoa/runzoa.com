"use client";

import {
  Bell,
  CalendarDays,
  CalendarSync,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Send,
  Users,
} from "lucide-react";

import {
  MemberGate,
  type MemberMenuItem,
  MemberShell,
  useMemberData,
} from "@/components/member/member-shell";
import type { AdminData } from "@/lib/admin";

// 관리자 왼쪽 목록 (틀은 components/member/member-shell.tsx)

const format = (count: number, unit: string) => `${count.toLocaleString("ko-KR")}${unit}`;

const MENU: MemberMenuItem<AdminData>[] = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard },
  {
    href: "/admin/contacts",
    label: "문의 관리",
    icon: MessageCircle,
    getBadge: ({ counts }) => `대기 ${format(counts.contacts.대기중, "건")}`,
  },
  {
    href: "/admin/members",
    label: "회원 관리",
    icon: Users,
    getBadge: ({ counts }) => format(counts.members.활동, "명"),
  },
  {
    href: "/admin/newsletter",
    label: "뉴스레터",
    icon: Mail,
    getBadge: ({ counts }) => format(counts.newsletter.구독중, "명"),
  },
  { href: "/admin/newsletter/send", label: "뉴스레터 발송", icon: Send },
  {
    href: "/admin/marathons",
    label: "대회 목록",
    icon: CalendarDays,
    getBadge: ({ counts }) => format(counts.marathons["예정 대회"], "개"),
  },
  {
    href: "/admin/alerts",
    label: "토스 알림",
    icon: Bell,
    getBadge: ({ alertTotals }) => format(alertTotals.people, "명"),
  },
  { href: "/admin/naver-calendar", label: "네이버 캘린더", icon: CalendarSync },
];

export const useAdmin = () => useMemberData<AdminData>();

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <MemberShell dataUrl="/admin/data" menuLabel="관리자 메뉴" menu={MENU}>
      {children}
    </MemberShell>
  );
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  return (
    <MemberGate guestDescription="관리자 계정으로 로그인하면 볼 수 있어요.">{children}</MemberGate>
  );
}
