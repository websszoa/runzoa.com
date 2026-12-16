import type { Metadata } from "next";

import { CalendarPage } from "@/components/calendar/calendar-page";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";

// 네이버 캘린더 구독 (/calendar/naver · 예전 주소 /calendar는 여기로 영구 이동): 네이버 공유 캘린더(접수일정 · 대회일정) 안내

const title = "네이버 캘린더로 마라톤 일정 구독";
const description =
  "국내 마라톤 접수 시작일과 대회일을 네이버 캘린더로 구독하세요. 한 번만 구독하면 새로 등록되는 대회 일정이 내 캘린더에 자동으로 들어가요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/calendar/naver" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/calendar/naver",
    title: `${title} | ${APP_NAME}`,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default function CalendarRoute() {
  return <CalendarPage />;
}
