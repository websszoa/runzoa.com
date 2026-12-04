"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BOTTOM_MENU } from "@/lib/navigation";
import { cn } from "@/lib/utils";

// 모바일 하단 메뉴 (홈 · 접수중 · 접수예정 · 접수미정)
// 상단 메뉴가 보이는 md(768px)부터는 숨겨요. 메뉴는 lib/navigation.ts의 BOTTOM_MENU에서 고쳐요.
// 높이를 바꾸면 푸터가 가려지지 않게 아래 여백(h-15)도 같이 바꾸세요.

export function PageBottomNav() {
  return (
    <div id="site-bottom-nav" className="md:hidden">
      {/* 고정된 메뉴에 푸터가 가려지지 않게 비워두는 자리 */}
      <div className="h-15 bg-muted/20" aria-hidden="true" />
      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-400/20 bg-background"
      >
        {/* 주소를 미리 알 수 없는 페이지에서도 링크는 처음 HTML에 들어가게, 강조 없는 메뉴를 먼저 보여줘요 */}
        <Suspense fallback={<Menu pathname={null} />}>
          <ActiveMenu />
        </Suspense>
      </nav>
    </div>
  );
}

function ActiveMenu() {
  return <Menu pathname={usePathname()} />;
}

function Menu({ pathname }: { pathname: string | null }) {
  return (
    <ul className="grid h-15 grid-cols-4">
      {BOTTOM_MENU.map(({ href, label, icon: Icon, textClass = "text-brand" }) => {
        const active = pathname === href;
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 text-[11px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                active ? cn("nanum-bold", textClass) : "nanum-regular text-muted-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
