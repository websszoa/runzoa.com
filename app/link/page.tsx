import type { Metadata } from "next";

import { LinkPage } from "@/components/link/link-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";
import { getLinkPage } from "@/lib/pages";

// 링크 모음: 인스타그램·스레드 프로필에 거는 페이지

const title = `${APP_NAME} 링크 모음`;
const description =
  "지금 접수 중인 마라톤 대회와 곧 접수가 시작되는 대회를 한곳에서 확인하고 바로 신청하세요.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/link" },
  // 접수중·접수예정 페이지와 내용이 겹쳐서 색인하지 않아요. (SNS에서 들어오는 용도)
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/link",
    title,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default async function LinkRoute() {
  return <LinkPage data={await getLinkPage()} />;
}
