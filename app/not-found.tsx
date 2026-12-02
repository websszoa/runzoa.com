import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Flame, Home } from "lucide-react";

import { MarathonSearchForm } from "@/components/marathon/marathon-search-form";

// 404 페이지 — 없는 주소로 들어왔을 때
// Next.js가 자동으로 noindex를 넣어서 검색 결과에는 나오지 않아요.
// 사이트를 떠나지 않도록 검색창과 주요 페이지 링크를 보여줘요.

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
};

const LINKS = [
  { href: "/", label: "홈으로", icon: Home },
  { href: "/marathon", label: "전체 대회 일정", icon: CalendarDays },
  { href: "/marathon/open", label: "지금 접수 중인 대회", icon: Flame },
];

export default function NotFound() {
  return (
    <main className="relative w-full flex-1 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-40 right-[4%] -z-10 size-96 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <p className="paperlogy-black text-7xl leading-none text-brand sm:text-8xl">404</p>
        <h1 className="mt-6 paperlogy-semibold text-2xl sm:text-3xl">페이지를 찾을 수 없어요</h1>
        <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]">
          주소가 바뀌었거나 삭제된 페이지예요. 찾으시는 대회를 검색해 보세요.
        </p>

        <MarathonSearchForm id="not-found-query" className="mt-8 w-full" />

        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background px-4 py-2 nanum-bold text-sm text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
