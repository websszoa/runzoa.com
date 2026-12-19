"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { MENU_COUNT_CLASS, SERVICE_MENU } from "@/lib/navigation";
import { cn } from "@/lib/utils";

// 상단 헤더(데스크톱) 메뉴 · page-header.tsx에서 써요
// - 지금 보고 있는 페이지 메뉴는 연한 배경 + 굵은 글씨로 살짝 강조해요. (aria-current="page")
// - 메뉴 오른쪽 숫자(counts)는 서버에서 계산해서 넘겨줘요.
// - 모바일에서는 CSS로만 숨겨요. HTML에는 남아 있어서 검색엔진이 링크를 수집할 수 있어요.


export function PageHeaderNav({ counts }: { counts: Record<string, number> }) {
  return (
    <nav aria-label="주요 메뉴" className="hidden items-center gap-1 md:flex">
      {/* 주소를 미리 알 수 없는 페이지에서도 링크는 처음 HTML에 들어가게, 강조 없는 메뉴를 먼저 보여줘요 */}
      <Suspense fallback={<Menu pathname={null} counts={counts} />}>
        <ActiveMenu counts={counts} />
      </Suspense>
    </nav>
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
  return SERVICE_MENU.map((item) => {
    const count = counts[item.href] ?? 0;
    const active = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md px-3 py-2 nanum-regular text-sm transition-colors hover:bg-muted",
          item.textClass ?? "text-muted-foreground hover:text-foreground",
          active && cn("bg-muted nanum-bold", !item.textClass && "text-foreground"),
        )}
      >
        {item.label}
        {count > 0 && (
          <span
            className={cn(
              "flex h-4 min-w-4 items-center justify-center rounded-full px-1 nanum-bold text-[10px] leading-none tabular-nums",
              MENU_COUNT_CLASS[item.href],
            )}
          >
            <span className="sr-only">, </span>
            {count}
            <span className="sr-only">개</span>
          </span>
        )}
      </Link>
    );
  });
}
