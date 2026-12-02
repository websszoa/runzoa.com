import type { Metadata } from "next";

import { MarathonListPage } from "@/components/marathon/marathon-list-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import {
  type MarathonListPageData,
  formatTopRegions,
  getMarathonListPage,
} from "@/lib/marathon-pages";

// 대회일정: 아직 열리지 않은 대회 전체 (월별로 묶음)
// 서버 HTML에 대회 전체가 들어가서 검색엔진이 모든 링크를 읽을 수 있어요.

function buildDescription(data: MarathonListPageData) {
  const regions = formatTopRegions(data);
  return (
    `현재 확인할 수 있는 전국 마라톤·트레일러닝 대회는 총 ${data.total}개예요. ` +
    `지금 접수 중인 대회 ${data.counts.open}개, 곧 접수가 시작되는 대회 ${data.counts.upcoming}개가 있어요.` +
    (regions ? ` 지역별로는 ${regions} 순으로 많아요.` : "")
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getMarathonListPage("all");
  // 화면 h1과 검색 결과 제목에 같은 연도를 넣어요. ("2027 마라톤 일정" 검색 대응)
  const title = `${data.mainYear} 전국 마라톤 대회 일정 (${data.total}개)`;
  const description = buildDescription(data);

  return {
    title,
    description,
    // ?view=grid 주소도 이 주소를 대표로 봐요.
    alternates: { canonical: "/marathon" },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: "/marathon",
      title,
      description,
      images: [APP_OG_IMAGE],
    },
  };
}

export default async function MarathonPage() {
  const data = await getMarathonListPage("all");

  return (
    <MarathonListPage
      kind="all"
      data={data}
      crumbs={[{ name: "대회일정", href: "/marathon" }]}
      heading={`${data.mainYear} 전국 마라톤 대회 일정`}
      description={buildDescription(data)}
      listTitle="마라톤 리스트"
      countLabel="대회가"
    />
  );
}
