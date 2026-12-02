import type { Metadata } from "next";

import { MarathonListPage } from "@/components/marathon/marathon-list-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import {
  type MarathonListPageData,
  copula,
  formatTopRegions,
  getMarathonListPage,
} from "@/lib/marathon-pages";

// 곧 접수 시작: 접수 날짜가 나왔지만 아직 시작 전인 대회 (접수 시작이 가까운 순)

function buildDescription(data: MarathonListPageData) {
  if (data.total === 0) {
    return "지금은 접수 시작을 앞둔 마라톤 대회가 없어요. 접수 중인 대회를 확인해 보세요.";
  }
  const regions = formatTopRegions(data);
  return (
    `곧 접수가 시작되는 전국 마라톤·트레일러닝 대회는 총 ${data.total}개예요.` +
    (data.first?.startDate
      ? ` 가장 먼저 접수가 열리는 대회는 ${data.first.name}(${data.first.startDate} 접수 시작)${copula(data.first.name)}.`
      : "") +
    (regions ? ` 지역별로는 ${regions} 순으로 많아요.` : "")
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getMarathonListPage("upcoming");
  const title = `곧 접수가 시작되는 마라톤 대회 (${data.total}개)`;
  const description = buildDescription(data);

  return {
    title,
    description,
    alternates: { canonical: "/marathon/upcoming" },
    // 접수 예정 대회가 하나도 없을 때는 빈 페이지라 색인하지 않아요.
    robots: data.total === 0 ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: "/marathon/upcoming",
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MarathonUpcomingPage() {
  const data = await getMarathonListPage("upcoming");

  return (
    <MarathonListPage
      kind="upcoming"
      data={data}
      crumbs={[
        { name: "대회일정", href: "/marathon" },
        { name: "곧 접수 시작", href: "/marathon/upcoming" },
      ]}
      heading="곧 접수가 시작되는 마라톤 대회"
      description={buildDescription(data)}
      listTitle="접수예정 리스트"
      countLabel="접수 예정인 대회가"
      flatLabel="접수 시작이 가까운 순"
      tone="blue"
    />
  );
}
