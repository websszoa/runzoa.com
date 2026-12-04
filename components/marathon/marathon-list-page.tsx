import Link from "next/link";

import { MarathonExplorer } from "@/components/marathon/marathon-explorer";
import {
  MarathonPageHeader,
  type Crumb,
} from "@/components/marathon/marathon-page-header";
import { MarathonStatusChips } from "@/components/marathon/marathon-status-chips";
import type { SectionTone } from "@/components/marathon/marathon-tones";
import { APP_SITE_URL } from "@/lib/constants";
import type { ListPageKind, MarathonListPageData } from "@/lib/pages";

// 대회 목록 페이지 공통 틀 (/marathon, /open, /upcoming, /tba, /closed)
// 헤더 디자인은 runzoa.com 마라톤 찾기 헤더, 본문 폭·여백도 같아요.

export function MarathonListPage({
  kind,
  data,
  crumbs,
  heading,
  description,
  listTitle,
  countLabel,
  flatLabel,
  tone = "brand",
}: {
  kind: ListPageKind;
  data: MarathonListPageData;
  crumbs: Crumb[]; // 홈 다음부터 (마지막이 현재 페이지)
  heading: string; // h1
  description: string;
  listTitle: string;
  countLabel: string;
  flatLabel?: string;
  tone?: SectionTone;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [{ name: "홈", href: "" }, ...crumbs].map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          item: `${APP_SITE_URL}${c.href}`,
        })),
      },
      {
        "@type": "ItemList",
        name: heading,
        numberOfItems: data.items.length,
        itemListElement: data.items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          url: `${APP_SITE_URL}/marathon/${item.slug}`,
        })),
      },
    ],
  };

  return (
    <main className="w-full flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* 페이지 헤더 (공통 디자인) + 접수 상태 칩 (마우스를 올리면 설명 툴팁) */}
      <MarathonPageHeader
        crumbs={crumbs}
        heading={heading}
        description={description}
      >
        <MarathonStatusChips
          chips={[
            {
              label: "접수중",
              count: data.counts.open,
              href: "/marathon/open",
              current: kind === "open",
            },
            {
              label: "접수예정",
              count: data.counts.upcoming,
              href: "/marathon/upcoming",
              current: kind === "upcoming",
            },
            {
              label: "접수미정",
              count: data.counts.tba,
              href: "/marathon/tba",
              current: kind === "tba",
            },
            {
              label: "접수마감",
              count: data.counts.closed,
              href: "/marathon/closed",
              current: kind === "closed",
            },
          ]}
        />
      </MarathonPageHeader>

      {/* 본문: 목록 (가로 폭·여백은 runzoa.com 마라톤 찾기와 동일) */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <MarathonExplorer
          items={data.items}
          today={data.today}
          title={listTitle}
          countLabel={countLabel}
          flatLabel={flatLabel}
          tone={tone}
          showCalendar
        />

        <p className="mt-14 rounded-2xl bg-muted/40 px-5 py-4 nanum-regular text-sm text-muted-foreground">
          {kind === "all" ? (
            <>
              지난 대회는{" "}
              <Link
                href={`/marathon/month/${data.today.slice(0, 7)}`}
                className="nanum-bold text-foreground underline-offset-4 hover:underline"
              >
                월별 일정
              </Link>
              에서 확인할 수 있어요.
            </>
          ) : (
            <>
              모든 대회는{" "}
              <Link
                href="/marathon"
                className="nanum-bold text-foreground underline-offset-4 hover:underline"
              >
                전체 대회 일정
              </Link>
              에서 확인할 수 있어요.
            </>
          )}{" "}
          ({data.today.replaceAll("-", ".")} 기준)
        </p>
      </div>
    </main>
  );
}
