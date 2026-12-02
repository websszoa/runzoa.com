import type { MetadataRoute } from "next";

import { APP_SITE_URL } from "@/lib/constants";

// robots.txt — 검색엔진이 어떤 주소를 수집해도 되는지 알려줘요.
//
// 검색 결과(/marathon/search)는 여기서 막지 않아요.
// robots.txt로 막으면 검색엔진이 페이지 안의 noindex를 읽지 못해서,
// 외부 링크가 걸린 검색 주소가 내용 없이 색인될 수 있어요. → 페이지의 noindex로 처리해요.

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${APP_SITE_URL}/sitemap.xml`,
    host: APP_SITE_URL,
  };
}
