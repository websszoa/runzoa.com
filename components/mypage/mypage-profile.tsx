"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Flame, type LucideIcon, Search } from "lucide-react";

import { formatKoreanDate, MemberPanel } from "@/components/member/member-panel";
import { useMyPage } from "@/components/mypage/mypage-shell";

// 내 정보 (/mypage)

const QUICK_LINKS: { href: string; icon: LucideIcon; label: string }[] = [
  { href: "/marathon/search", icon: Search, label: "대회 찾기" },
  { href: "/marathon", icon: CalendarDays, label: "대회 일정" },
  { href: "/marathon/open", icon: Flame, label: "접수 중인 대회" },
];

export function MyPageProfile() {
  const { data } = useMyPage();
  const rows = [
    ["이름", data.fullName],
    ["이메일", data.email ?? "-"],
    ["로그인 방식", data.provider],
    ["회원 등급", data.isAdmin ? "관리자" : "일반 회원"],
    ["가입일", formatKoreanDate(data.memberSince)],
    ["방문 횟수", `${data.visitCount.toLocaleString("ko-KR")}번`],
  ];

  return (
    <MemberPanel id="profile" title="내 정보" description="런조아에 등록된 회원 정보예요.">
      <dl className="divide-y text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[160px_minmax(0,1fr)]">
            <dt className="nanum-regular text-muted-foreground">{label}</dt>
            <dd className="nanum-bold break-all">{value}</dd>
          </div>
        ))}
      </dl>

      <nav aria-labelledby="mypage-quick-title" className="border-t pt-6">
        <h3 id="mypage-quick-title" className="paperlogy-semibold text-lg">
          바로가기
        </h3>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {QUICK_LINKS.map(({ href, icon: Icon, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-12 items-center gap-3 rounded-lg border px-4 nanum-regular text-sm transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
              >
                <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                {label}
                <ArrowRight
                  className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </MemberPanel>
  );
}
