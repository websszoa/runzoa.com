import type { MetadataRoute } from "next";

import { APP_SITE_URL, getMarathonCoverUrl } from "@/lib/constants";
import { CONTACT_ITEMS } from "@/lib/contact";
import {
  MONTH_INDEX_MIN_COUNT,
  getMonthSummaries,
  getDetailPageMarathons,
} from "@/lib/marathons";

// sitemap.xml — 검색엔진에 "색인할 페이지 목록"을 알려줘요.
// 구글 서치콘솔 · 네이버 서치어드바이저에 https://runzoa.com/sitemap.xml 을 제출하세요.
//
// 규칙
// - 색인하는 페이지만 넣어요. (검색 결과, 대회 5개 미만인 월별 페이지처럼 noindex인 페이지는 제외)
// - changeFrequency · priority는 Google이 무시해서 넣지 않아요.
// - lastModified는 정확한 수정일을 알 수 없어서 넣지 않아요. (틀린 날짜는 오히려 신뢰도를 떨어뜨려요)
// - 대회 상세 페이지에는 포스터 이미지를 함께 넣어서 이미지 검색에도 노출돼요.

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${APP_SITE_URL}${path}`;

  // 고정 페이지
  const staticPages = [
    "",
    "/marathon",
    "/marathon/open",
    "/marathon/upcoming",
    "/marathon/tba",
    "/marathon/closed",
    "/calendar/naver",
    "/calendar/kakao",
    "/newsletter",
    "/toss",
    "/about",
    "/advertise",
    "/notice",
    "/geocoder",
    ...CONTACT_ITEMS.map((item) => item.href),
    "/terms",
    "/privacy",
    "/privacy/app",
    "/policy",
  ].map((path) => ({ url: url(path) }));

  // 월별 페이지 (대회가 MONTH_INDEX_MIN_COUNT개 이상인 달만 — 나머지는 noindex)
  const monthPages = getMonthSummaries()
    .filter((s) => s.count >= MONTH_INDEX_MIN_COUNT)
    .map((s) => ({ url: url(`/marathon/month/${s.month}`) }));

  // 대회 상세 페이지 (지난 대회 · 대회예정 포함)
  const detailPages = getDetailPageMarathons().map((m) => ({
    url: url(`/marathon/${m.slug}`),
    images: [new URL(getMarathonCoverUrl(m.slug), APP_SITE_URL).href],
  }));

  return [...staticPages, ...monthPages, ...detailPages];
}
