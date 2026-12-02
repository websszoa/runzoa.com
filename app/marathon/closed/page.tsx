import type { Metadata } from "next";

import { MarathonListPage } from "@/components/marathon/marathon-list-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import {
  type MarathonListPageData,
  copula,
  formatTopRegions,
  getMarathonListPage,
} from "@/lib/marathon-pages";

// 접수마감: 접수는 끝났지만 아직 열리지 않은 대회 (개최일이 가까운 순)
// 대회가 열리면 자동으로 빠지고, 지난 대회는 월별 페이지에서 볼 수 있어요.

function buildDescription(data: MarathonListPageData) {
  if (data.total === 0) {
    return "지금은 접수가 마감된 대회가 없어요. 접수 중인 대회를 확인해 보세요.";
  }
  const regions = formatTopRegions(data);
  return (
    `접수는 끝났지만 아직 열리지 않은 전국 마라톤·트레일러닝 대회는 총 ${data.total}개예요.` +
    (data.first
      ? ` 가장 먼저 열리는 대회는 ${data.first.name}(${data.first.eventDate} 개최)${copula(data.first.name)}.`
      : "") +
    (regions ? ` 지역별로는 ${regions} 순으로 많아요.` : "")
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getMarathonListPage("closed");
  const title = `접수가 마감된 마라톤 대회 (${data.total}개)`;
  const description = buildDescription(data);

  return {
    title,
    description,
    alternates: { canonical: "/marathon/closed" },
    // 접수마감 대회가 하나도 없을 때는 빈 페이지라 색인하지 않아요.
    robots: data.total === 0 ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: "/marathon/closed",
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MarathonClosedPage() {
  const data = await getMarathonListPage("closed");

  return (
    <MarathonListPage
      kind="closed"
      data={data}
      crumbs={[
        { name: "대회일정", href: "/marathon" },
        { name: "접수마감", href: "/marathon/closed" },
      ]}
      heading="접수가 마감된 마라톤 대회"
      description={buildDescription(data)}
      listTitle="접수마감 리스트"
      countLabel="접수가 마감된 대회가"
      flatLabel="개최일이 가까운 순"
      tone="gray"
    />
  );
}
