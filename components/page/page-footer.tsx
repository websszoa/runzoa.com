import Link from "next/link";
import { cacheLife } from "next/cache";
import { Calendar } from "lucide-react";
import {
  APP_COPYRIGHT,
  APP_DESCRIPTION,
  APP_EMAIL,
  APP_ENG_NAME,
  APP_NAME,
  APP_PHONE,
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
  type FooterGroup,
} from "@/lib/navigation";

const MONTH_LINK_COUNT = 5;

// "월별 일정": 이번 달부터 대회가 있는 달 5개를 자동으로 보여줘요.
// 모든 페이지 하단에서 월별 페이지로 가는 내부 링크가 생겨서 SEO에 유리해요.
// 달이 바뀌어야 하므로 1시간마다 갱신해요.
// (아이콘은 캐시에 저장할 수 없어서 PageFooter에서 붙여요)
async function getMonthLinks(): Promise<{ label: string; href: string }[]> {
  "use cache";
  cacheLife("hours");

  const thisMonth = getKoreanToday(Date.now()).slice(0, 7);
  const months = getMonthSummaries()
    .filter((s) => s.month >= thisMonth)
    .slice(0, MONTH_LINK_COUNT);

  return months.map((s) => ({
    label: formatMonthLabel(s.month),
    href: `/marathon/month/${s.month}`,
  }));
}

// 구성·아이콘·간격은 cafezoa.com 푸터와 같고, 색과 글꼴은 런조아 것을 써요.
export async function PageFooter() {
  const monthLinks = await getMonthLinks();
  const monthGroup: FooterGroup = {
    title: "Monthly",
    label: "월별 일정",
    links: monthLinks.map((link) => ({ ...link, icon: Calendar })),
  };
  const groups = [monthGroup, FOOTER_FIND_GROUP, ...FOOTER_INFO_GROUPS].filter(
    (g) => g.links.length > 0,
  );

  return (
    <footer id="site-footer" className="border-t bg-muted/20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[4fr_6fr] lg:px-8">
        {/* 로고 · 슬로건 · 소개 · 연락처 */}
        <div>
          <Link
            href="/"
            aria-label={`${APP_NAME} 홈으로`}
            className="-mt-1 inline-flex items-center paperlogy-black text-3xl uppercase text-brand"
          >
            {APP_ENG_NAME}
          </Link>
          <p className="mt-2 nanum-regular text-[15px] text-foreground">
            {APP_SLOGAN}
          </p>
          <p className="mt-2 max-w-lg break-keep nanum-regular text-sm leading-6 text-muted-foreground">
            {APP_DESCRIPTION}
          </p>
          <address className="mt-4 flex flex-col gap-3 nanum-regular text-sm not-italic text-muted-foreground sm:flex-row sm:items-center sm:gap-5">
            <a
              href={`tel:${APP_PHONE.replaceAll("-", "")}`}
              className="flex items-center gap-2 transition-colors hover:text-foreground"
            >
              대표번호 <span className="text-foreground">{APP_PHONE}</span>
            </a>
            <a
              href={`mailto:${APP_EMAIL}`}
              className="flex items-center gap-2 transition-colors hover:text-foreground"
            >
              이메일 문의 <span className="text-foreground">{APP_EMAIL}</span>
            </a>
          </address>
        </div>

        {/* 메뉴 (첫 번째 "월별 일정"만 칸을 넓혀서 오른쪽 여백을 더 줘요) */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-10 sm:grid-cols-[1.3fr_repeat(4,1fr)] sm:gap-2">
          {groups.map(({ title, label, links }) => (
            <nav key={title} aria-label={label}>
              <p className="paperlogy-medium text-xs tracking-[0.16em] uppercase text-brand">
                {title}
              </p>
              <ul className="mt-4 space-y-3">
                {links.map(({ label, href, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      {...(href.startsWith("https://") && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                      })}
                      className="flex items-center gap-2 whitespace-nowrap nanum-regular text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-4 shrink-0 text-brand"
                      />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-center nanum-regular text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
          <p>{APP_COPYRIGHT}</p>
          <p>Made for runners in Korea.</p>
        </div>
      </div>
    </footer>
  );
}
