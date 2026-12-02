import type { Metadata } from "next";

import { MarathonListPage } from "@/components/marathon/marathon-list-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import {
  type MarathonListPageData,
  copula,
  formatTopRegions,
  getMarathonListPage,
} from "@/lib/marathon-pages";

// 접수중: 지금 접수하고 있는 대회 (마감이 가까운 순)

function buildDescription(data: MarathonListPageData) {
  if (data.total === 0) {
    return "지금은 접수 중인 마라톤 대회가 없어요. 곧 접수가 시작되는 대회를 확인해 보세요.";
  }
  const regions = formatTopRegions(data);
  return (
    `지금 접수 중인 전국 마라톤·트레일러닝 대회는 총 ${data.total}개예요.` +
    (data.first?.endDate
      ? ` 마감이 가장 가까운 대회는 ${data.first.name}(${data.first.endDate} 마감)${copula(data.first.name)}.`
      : "") +
    (regions ? ` 지역별로는 ${regions} 순으로 많아요.` : "")
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getMarathonListPage("open");
  const title = `지금 접수 중인 마라톤 대회 (${data.total}개)`;
  const description = buildDescription(data);

  return {
    title,
    description,
    alternates: { canonical: "/marathon/open" },
    // 접수 중인 대회가 하나도 없을 때는 빈 페이지라 색인하지 않아요.
    robots: data.total === 0 ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: "/marathon/open",
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MarathonOpenPage() {
  const data = await getMarathonListPage("open");

  return (
    <MarathonListPage
      kind="open"
      data={data}
      crumbs={[
        { name: "대회일정", href: "/marathon" },
        { name: "접수중", href: "/marathon/open" },
      ]}
      heading="지금 접수 중인 마라톤 대회"
      description={buildDescription(data)}
      listTitle="접수중 리스트"
      countLabel="접수 중인 대회가"
      flatLabel="마감이 가까운 순"
    />
  );
}
