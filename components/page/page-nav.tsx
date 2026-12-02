import Link from "next/link";

import { cn } from "@/lib/utils";

// 문서 페이지 탭 메뉴 (runzoa.com과 같은 디자인)

export type PageNavItem = { label: string; href: string; active: boolean };

export function PageNav({ ariaLabel, items }: { ariaLabel: string; items: readonly PageNavItem[] }) {
  return (
    <nav aria-label={ariaLabel} className="border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-md bg-muted/60 px-4 py-2 nanum-regular text-sm text-muted-foreground transition-colors hover:text-foreground",
              item.active && "bg-brand/10 nanum-bold text-brand hover:text-brand",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
