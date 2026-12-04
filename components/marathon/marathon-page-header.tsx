import Link from "next/link";
import { CalendarDays } from "lucide-react";

// 대회 페이지 헤더 공통 디자인 (runzoa.com 마라톤 찾기 헤더)
// 대회 목록 5개 페이지 + 월별 페이지가 같이 써요. 디자인은 여기만 고치면 돼요.

export type Crumb = { name: string; href: string };

export function MarathonPageHeader({
  crumbs,
  heading,
  description,
  children,
}: {
  crumbs: Crumb[]; // 홈 다음부터 (마지막이 현재 페이지)
  heading: string; // h1
  description: string;
  children?: React.ReactNode; // 아래쪽 영역 (상태 칩, 이전·다음 달 등)
}) {
  const current = crumbs[crumbs.length - 1];

  return (
    <header className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-40 right-[4%] -z-10 size-96 rounded-full bg-brand/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -left-28 -z-10 size-80 rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-500/10"
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-20">
        <div>
          {/* 경로 표시 (알약 모양) */}
          <nav aria-label="현재 위치" className="mb-5">
            <ol className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 nanum-regular text-[13px] text-muted-foreground">
              <li className="inline-flex items-center gap-2">
                <CalendarDays
                  aria-hidden="true"
                  className="size-3.5 text-brand"
                />
                <Link href="/" className="hover:text-foreground">
                  홈
                </Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.href} className="inline-flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  {c === current ? (
                    <span aria-current="page" className="text-foreground">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-foreground">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <h1 className="break-keep paperlogy-semibold text-balance text-4xl leading-[1.2] tracking-tight sm:text-5xl lg:text-6xl">
            {heading}
          </h1>
          <p className="mt-5 max-w-3xl break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]">
            {description}
          </p>

          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </header>
  );
}
