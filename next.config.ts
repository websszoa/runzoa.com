import { existsSync, readFileSync, readdirSync } from "node:fs";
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
  { source: "/calendar-add", destination: "/calendar/kakao" }, // 예전 "카카오 캘린더에 추가" 페이지
  { source: "/calendar", destination: "/calendar/naver" }, // 네이버 캘린더 페이지 주소 변경 (2026-12)
];

// 포스터 파일이 없는 대회 (기본 이미지 runzoa.webp를 보여줘요 → lib/constants.ts)
// 빌드할 때마다 폴더를 다시 확인해요. 개발 중에 포스터를 넣었으면 개발 서버를 다시 켜야 반영돼요.
function getSlugsWithoutCover(): string[] {
  const folder = "public/marathon/cover";
  if (!existsSync(folder)) return []; // 포스터를 다른 저장소로 옮긴 경우
  const covers = new Set(readdirSync(folder));
  return readdirSync("data")
    .filter((file) => /^marathons_\d{4}\.json$/.test(file))
    .flatMap((file) => JSON.parse(readFileSync(`data/${file}`, "utf8")) as { slug: string }[])
    .map(({ slug }) => slug)
    .filter((slug) => slug && !covers.has(`${slug}.webp`));
}

const nextConfig: NextConfig = {
  devIndicators: false, // 개발 화면 왼쪽 아래의 Next.js 버튼 숨기기 (오류 창은 그대로 떠요)
  // 휴대폰에서 내부 IP(예: http://172.30.1.25:3000)로 개발 서버를 열 때 필요해요.
  // 없으면 개발용 자바스크립트가 막혀서 버튼·슬라이드 같은 동작이 하나도 안 돼요. (배포에는 영향 없음)
  allowedDevOrigins: ["172.30.*.*", "192.168.*.*", "10.*.*.*"],
  env: { SLUGS_WITHOUT_COVER: getSlugsWithoutCover().join(",") },
  async redirects() {
    return LEGACY_REDIRECTS.map((rule) => ({ ...rule, permanent: true }));
  },
  // 글꼴은 바뀌지 않는 파일이라 브라우저에 1년 동안 저장해요. (글꼴이 바뀌면 파일 이름도 자동으로 바뀌어요: scripts/split-fonts.py)
  async headers() {
    return [
      {
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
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
