"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BOTTOM_MENU, MENU_COUNT_CLASS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

// 모바일 하단 메뉴 목록 · page-bottom-nav.tsx에서 써요
// - 지금 페이지 메뉴는 굵은 글씨 + 메뉴 색으로 강조해요.
// - 메뉴 이름 오른쪽 숫자(counts)는 서버에서 계산해서 넘겨줘요. (lib/menu-counts.ts)

export function BottomNavMenu({ counts }: { counts: Record<string, number> }) {
  return (
    // 주소를 미리 알 수 없는 페이지에서도 링크는 처음 HTML에 들어가게, 강조 없는 메뉴를 먼저 보여줘요
    <Suspense fallback={<Menu pathname={null} counts={counts} />}>
      <ActiveMenu counts={counts} />
    </Suspense>
  );
}

function ActiveMenu({ counts }: { counts: Record<string, number> }) {
  return <Menu pathname={usePathname()} counts={counts} />;
}

function Menu({
  pathname,
  counts,
}: {
  pathname: string | null;
  counts: Record<string, number>;
}) {
  return (
    <ul className="grid h-15 grid-cols-4">
      {BOTTOM_MENU.map(({ href, label, icon: Icon, textClass = "text-brand" }) => {
        const active = pathname === href;
        const count = counts[href] ?? 0;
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
              <span className="flex items-center gap-0.5">
                {label}
                {count > 0 && (
                  <span
                    className={cn(
                      "flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-1 nanum-bold text-[9px] leading-none tabular-nums",
                      MENU_COUNT_CLASS[href],
                    )}
                  >
                    <span className="sr-only">, </span>
                    {count}
                    <span className="sr-only">개</span>
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
