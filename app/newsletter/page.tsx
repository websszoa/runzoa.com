import type { Metadata } from "next";

import { NewsletterPage } from "@/components/newsletter/newsletter-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";

// 뉴스레터 소개 · 구독 페이지

const title = "마라톤 뉴스레터 구독";
const description =
  "새로 등록된 마라톤 대회와 접수 시작 소식을 메일로 받아보세요. 런조아가 필요한 정보만 골라 정리해 드려요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/newsletter" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/newsletter",
    title: `${title} | ${APP_NAME}`,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default function NewsletterRoute() {
  return <NewsletterPage />;
}
