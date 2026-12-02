import Link from "next/link";
import { cacheLife } from "next/cache";

import {
  APP_COPYRIGHT,
  APP_DESCRIPTION,
  APP_ENG_NAME,
  APP_NAME,
  APP_SLOGAN,
} from "@/lib/constants";
import {
  formatMonthLabel,
  getKoreanToday,
  getMonthSummaries,
} from "@/lib/marathons";
import {
  FOOTER_FIND_GROUP,
  FOOTER_INFO_GROUPS,
  SOCIAL_LINKS,
  type FooterGroup,
} from "@/lib/navigation";

const MONTH_LINK_COUNT = 6;

// "월별 일정": 이번 달부터 대회가 있는 달 6개를 자동으로 보여줘요.
// 모든 페이지 하단에서 월별 페이지로 가는 내부 링크가 생겨서 SEO에 유리해요.
// 달이 바뀌어야 하므로 1시간마다 갱신해요.
async function getMonthGroup(): Promise<FooterGroup> {
  "use cache";
  cacheLife("hours");

  const thisMonth = getKoreanToday(Date.now()).slice(0, 7);
  const months = getMonthSummaries()
    .filter((s) => s.month >= thisMonth)
    .slice(0, MONTH_LINK_COUNT);

  return {
    title: "월별 일정",
    links: months.map((s) => ({
      label: formatMonthLabel(s.month),
      href: `/marathon/month/${s.month}`,
    })),
  };
}

export async function PageFooter() {
  const monthGroup = await getMonthGroup();
  const groups = [FOOTER_FIND_GROUP, monthGroup, ...FOOTER_INFO_GROUPS].filter(
    (g) => g.links.length > 0,
  );

  return (
    <footer id="site-footer" className="border-t bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_2.1fr] lg:gap-16">
          {/* 로고 · 소개 · SNS */}
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label={`${APP_NAME} 홈으로`}
              className="paperlogy-black text-2xl uppercase leading-none text-brand"
            >
              {APP_ENG_NAME}
            </Link>
            <p className="mt-5 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
              {APP_DESCRIPTION}
            </p>
            <ul className="mt-6 flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${APP_NAME} ${social.label} (새 창)`}
                    className="flex size-11 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors hover:text-brand"
                  >
                    <svg
                      aria-hidden="true"
                      className="size-4"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 메뉴 */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 xl:gap-x-10">
            {groups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="paperlogy-semibold text-[15px]">{group.title}</h2>
                <ul className="mt-4 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="nanum-regular text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center gap-2 border-t pt-6 text-center nanum-regular text-xs text-muted-foreground sm:flex-row sm:justify-between sm:gap-3 sm:text-left">
          <p>{APP_COPYRIGHT}</p>
          <p>{APP_SLOGAN}</p>
        </div>
      </div>
    </footer>
  );
}
