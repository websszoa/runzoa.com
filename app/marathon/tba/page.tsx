import type { Metadata } from "next";

import { MarathonListPage } from "@/components/marathon/marathon-list-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import {
  type MarathonListPageData,
  copula,
  formatTopRegions,
  getMarathonListPage,
} from "@/lib/marathon-pages";

// 접수미정: 대회 날짜는 나왔지만 아직 접수 날짜가 안 나온 대회 (개최일이 가까운 순)
// 접수 날짜가 데이터에 들어가면 자동으로 "곧 접수 시작"이나 "접수중"으로 옮겨가요.

function buildDescription(data: MarathonListPageData) {
  if (data.total === 0) {
    return "지금은 접수 날짜를 기다리는 마라톤 대회가 없어요. 접수 중인 대회를 확인해 보세요.";
  }
  const regions = formatTopRegions(data);
  return (
    `아직 접수 날짜가 발표되지 않은 전국 마라톤·트레일러닝 대회는 총 ${data.total}개예요.` +
    (data.first
      ? ` 가장 먼저 열리는 대회는 ${data.first.name}(${data.first.eventDate} 개최)${copula(data.first.name)}.`
      : "") +
    (regions ? ` 지역별로는 ${regions} 순으로 많아요.` : "")
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getMarathonListPage("tba");
  const title = `접수 일정을 기다리는 마라톤 대회 (${data.total}개)`;
  const description = buildDescription(data);

  return {
    title,
    description,
    alternates: { canonical: "/marathon/tba" },
    // 접수미정 대회가 하나도 없을 때는 빈 페이지라 색인하지 않아요.
    robots: data.total === 0 ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: "/marathon/tba",
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MarathonTbaPage() {
  const data = await getMarathonListPage("tba");

  return (
    <MarathonListPage
      kind="tba"
      data={data}
      crumbs={[
        { name: "대회일정", href: "/marathon" },
        { name: "접수미정", href: "/marathon/tba" },
      ]}
      heading="접수 일정을 기다리는 마라톤 대회"
      description={buildDescription(data)}
      listTitle="접수미정 리스트"
      countLabel="접수 미정인 대회가"
      flatLabel="개최일이 가까운 순"
      tone="emerald"
    />
  );
}
