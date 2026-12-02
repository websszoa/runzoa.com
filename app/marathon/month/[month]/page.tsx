import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { MarathonPageHeader } from "@/components/marathon/marathon-page-header";

import {
  MarathonListItem,
  MarathonRowList,
} from "@/components/marathon/marathon-list-item";
import { APP_NAME, APP_OG_IMAGE, APP_SITE_URL } from "@/lib/constants";
import {
  MONTH_INDEX_MIN_COUNT,
  formatDateLabel,
  formatMonthLabel,
  getMarathonsByMonth,
  getMonthStats,
  getMonthSummaries,
  isValidMonthKey,
  toListData,
} from "@/lib/marathons";
import { cn } from "@/lib/utils";

// 즉시 이동(Partial Prefetching) 검사에서 제외해요.
// 헤더 제목부터 목록까지 거의 전부 달마다 달라서 공통 뼈대(App Shell)로 남길 부분이 없어요.
// 페이지는 빌드 때 HTML이 미리 만들어지므로 SEO·속도에는 영향이 없어요.
export const instant = false;

// 대회가 1개 이상 있는 달만 빌드 때 미리 만들어요.
// 그 외 주소(대회 0개인 달, 잘못된 형식)는 아래에서 notFound()로 404 처리해요.
export function generateStaticParams() {
  return getMonthSummaries().map(({ month }) => ({ month }));
}

export async function generateMetadata({
  params,
}: PageProps<"/marathon/month/[month]">): Promise<Metadata> {
  const { month } = await params;
  if (!isValidMonthKey(month)) return {};

  const list = getMarathonsByMonth(month);
  if (list.length === 0) return {};

  const label = formatMonthLabel(month);
  const title = `${label} 마라톤 대회 일정 (${list.length}개)`;
  const description = buildIntro(month);
  const url = `/marathon/month/${month}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    // 대회가 적은 달은 색인하지 않지만, 링크는 따라가게(follow) 해요.
    robots:
      list.length < MONTH_INDEX_MIN_COUNT
        ? { index: false, follow: true }
        : undefined,
    // openGraph는 layout 값을 통째로 덮어쓰므로 siteName·locale도 다시 넣어요.
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url,
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MonthPage({
  params,
}: PageProps<"/marathon/month/[month]">) {
  const { month } = await params;
  if (!isValidMonthKey(month)) notFound();

  const list = getMarathonsByMonth(month);
  if (list.length === 0) notFound();

  const label = formatMonthLabel(month);
  const summaries = getMonthSummaries();
  const index = summaries.findIndex((s) => s.month === month);
  const prev = summaries[index - 1];
  const next = summaries[index + 1];

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: APP_SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "대회일정",
        item: `${APP_SITE_URL}/marathon`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${label} 마라톤`,
        item: `${APP_SITE_URL}/marathon/month/${month}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c"),
        }}
      />

      <main className="w-full flex-1">
        {/* 페이지 헤더 (대회 목록 페이지와 같은 공통 디자인) + 이전·다음 달 */}
        <MarathonPageHeader
          crumbs={[
            { name: "대회일정", href: "/marathon" },
            { name: label, href: `/marathon/month/${month}` },
          ]}
          heading={`${label} 마라톤 대회 일정`}
          description={buildIntro(month)}
        >
          <nav
            aria-label="다른 달 이동"
            className="flex flex-wrap items-center gap-2"
          >
            <MonthNavLink item={prev} direction="prev" />
            <MonthNavLink item={next} direction="next" />
          </nav>
        </MarathonPageHeader>

        {/* 본문 (가로 폭·여백은 대회 목록 페이지와 동일) */}
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {/* 대회 목록 */}
          <section aria-labelledby="month-list-title">
            <h2 id="month-list-title" className="sr-only">
              {label} 대회 목록
            </h2>
            <div className="overflow-hidden rounded-2xl border bg-background">
              <MarathonRowList count={list.length} ordered>
                {list.map((marathon) => (
                  <li key={marathon.slug} className="min-w-0 bg-background">
                    <MarathonListItem item={toListData(marathon)} />
                  </li>
                ))}
              </MarathonRowList>
            </div>
          </section>

          {/* 전체 월 바로가기: 다른 월별 페이지로 가는 내부 링크 */}
          <section aria-labelledby="month-all-title" className="mt-12">
            <h2 id="month-all-title" className="paperlogy-semibold text-lg">
              다른 달 마라톤 일정
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {summaries.map((s) => (
                <li key={s.month}>
                  <Link
                    href={`/marathon/month/${s.month}`}
                    aria-current={s.month === month ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 nanum-regular text-sm transition-colors",
                      s.month === month
                        ? "border-brand bg-brand text-brand-foreground"
                        : "text-muted-foreground hover:border-brand hover:text-brand",
                    )}
                  >
                    {formatMonthLabel(s.month)}
                    <span className="text-xs opacity-70">{s.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}

function MonthNavLink({
  item,
  direction,
}: {
  item?: { month: string; count: number };
  direction: "prev" | "next";
}) {
  if (!item) return null;
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <Link
      href={`/marathon/month/${item.month}`}
      rel={direction}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 nanum-regular text-sm text-muted-foreground transition-colors hover:border-brand hover:text-brand",
        direction === "next" && "flex-row-reverse",
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {formatMonthLabel(item.month)}
    </Link>
  );
}

/** 데이터로 만드는 월별 소개 문구 (페이지마다 내용이 달라져서 SEO에 유리해요) */
function buildIntro(month: string): string {
  const label = formatMonthLabel(month);
  const stats = getMonthStats(getMarathonsByMonth(month));
  const parts: string[] = [];

  parts.push(`${label}에는 총 ${stats.total}개의 러닝 대회가 열려요.`);

  if (stats.trail > 0) {
    parts.push(`마라톤 ${stats.marathon}개, 트레일러닝 ${stats.trail}개예요.`);
  }

  if (stats.topRegions.length > 1) {
    const regions = stats.topRegions
      .map(([name, count]) => `${name} ${count}개`)
      .join(", ");
    parts.push(`지역별로는 ${regions} 순으로 많아요.`);
  } else if (stats.topRegions.length === 1) {
    parts.push(`대회는 ${stats.topRegions[0][0]}에서 열려요.`);
  }

  if (stats.overseas > 0) {
    parts.push(`해외 대회도 ${stats.overseas}개 있어요.`);
  }

  if (stats.busiestDay && stats.busiestDay.count > 1) {
    parts.push(
      `가장 많은 대회가 열리는 날은 ${formatDateLabel(stats.busiestDay.date)}로 ${stats.busiestDay.count}개예요.`,
    );
  }

  return parts.join(" ");
}
