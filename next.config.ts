import type { NextConfig } from "next";

// 예전 runzoa.com 주소 → 새 주소 (검색 결과나 다른 사이트의 링크로 들어온 방문자를 위해)
// - 내용이 비슷한 페이지가 있을 때만 연결해요. 블로그처럼 없어진 페이지는 404가 맞아요.
// - 위에서부터 먼저 맞는 규칙이 적용돼요. /marathon-calendar는 달을 확인해야 해서 proxy.ts에 있어요.
const query = (key: string, value: string) => [{ type: "query" as const, key, value }];

const LEGACY_REDIRECTS = [
  { source: "/marathon-list", has: query("status", "open"), destination: "/marathon/open" },
  { source: "/marathon-list", has: query("status", "upcoming"), destination: "/marathon/upcoming" },
  { source: "/marathon-list", destination: "/marathon" },
  { source: "/marathon-year", destination: "/marathon" },
  { source: "/marathon-map", destination: "/marathon" },
  { source: "/marathon-search", destination: "/marathon/search" }, // ?q=검색어는 그대로 따라가요
  { source: "/support", has: query("type", "inquiry"), destination: "/contact/inquiry" },
  { source: "/support", has: query("type", "complaint"), destination: "/contact/complaint" },
  { source: "/support", has: query("type", "correction"), destination: "/contact/correction" },
  { source: "/support", destination: "/contact" },
  { source: "/new", destination: "/notice" },
  { source: "/news", destination: "/notice" },
  { source: "/newsletter", destination: "/" }, // 구독하기가 홈 맨 아래에 있어요
  { source: "/link", destination: "/" }, // SNS 프로필에 걸었던 링크 모음
];

const nextConfig: NextConfig = {
  async redirects() {
    return LEGACY_REDIRECTS.map((rule) => ({ ...rule, permanent: true }));
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
