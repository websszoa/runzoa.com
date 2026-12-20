export const APP_NAME = "런조아";
export const APP_ENG_NAME = "Runzoa";
export const APP_SLOGAN = "마라톤 여정을 위한 완벽한 가이드";
export const APP_COPYRIGHT = "© 2026 Runzoa. All rights reserved.";

export const APP_SITE_URL = "https://runzoa.com";
export const APP_EMAIL = "helpzoa@naver.com"; // 문의·대회 등록 요청 (정책 문서에 표시)
export const APP_PHONE = "010-8022-8105"; // 대표번호 (푸터에 표시)
export const APP_INSTAGRAM_URL = "https://www.instagram.com/runzoa_official";
export const APP_THREADS_URL = "https://www.threads.com/@runzoa_official";
export const APP_TOSS_URL = "https://tossminiapp.com/s/ZeWGJPQx";

// 네이버 공유 캘린더 공개 링크 (/calendar/naver 페이지의 구독 버튼)
// 네이버 캘린더 → 캘린더 설정 → "공개" 링크를 넣으세요. null이면 "링크 준비 중"으로 보여요.
// ⚠️ 초대장 링크(m.calendar.naver.com/invite/...)는 1명만 참여할 수 있고 일정 수정 권한까지 줘서 쓰면 안 돼요.
export const NAVER_CALENDAR_URLS: Record<"registration" | "race", string | null> = {
  registration: "https://naver.me/GM3r9Hqc", // 런조아 접수일정 마라톤 모음
  race: "https://naver.me/GjyTtobQ", // 런조아 대회일정 마라톤 모음
};

// 구글 애널리틱스 측정 ID (예전 runzoa.com과 같은 값이라 방문 기록이 이어져요)
// 확인: analytics.google.com → 관리 → 데이터 스트림
export const GOOGLE_ANALYTICS_ID = "G-SJT6ZMYPQJ";

export const APP_DESCRIPTION =
  "국내외 마라톤 대회 정보, 코스 정보, 참가 신청, 마라톤 팁과 가이드를 제공하는 종합 마라톤 정보 사이트입니다.";
export const APP_KEYWORDS =
  "런조아, runzoa, 마라톤 일정, 전국 마라톤 대회, 마라톤 접수, 하프마라톤 일정, 러닝 대회, 2026 마라톤 일정, 트레일런 대회, 해외 마라톤, 마라톤 참가 신청, 초보 마라톤 준비, 전국 마라톤 캘린더, 접수 중 마라톤 대회, 마라톤 대회 정보, 마라톤 코스 안내, 마라톤 참가비, 마라톤 대회 후기, 마라톤 대회 추천";

// 기본 공유 이미지 (카카오톡·SNS에 링크를 보낼 때)
// 페이지에서 openGraph를 따로 지정하면 layout 값이 통째로 사라지므로 images에 이 값을 다시 넣어주세요.
// 사이트 기본 공유 미리보기 이미지 (1200×630 가로, public/runzoa.jpg)
export const APP_OG_IMAGE = {
  url: "/runzoa.jpg",
  width: 1200,
  height: 630,
  alt: `${APP_NAME} RUNZOA.COM`,
};

// 대회 포스터(커버) 이미지: Cloudflare R2(runzoa-images 버킷)에 있어요. 주소: img.runzoa.com/<slug>.webp
// 올리는 방법: data-cafe 저장소 images/runzoa/original/에 <slug>.jpg를 넣고 `npm run sync:runzoa`
export const MARATHON_COVER_BASE_URL = "https://img.runzoa.com";

// 포스터가 없거나 불러오지 못했을 때 보여주는 기본 이미지
export const DEFAULT_COVER_URL = "/marathon/cover/runzoa.webp";

// 포스터 파일이 없는 대회 (빌드할 때 next.config.ts에서 자동으로 찾아요)
const SLUGS_WITHOUT_COVER = new Set((process.env.SLUGS_WITHOUT_COVER ?? "").split(","));

export function getMarathonCoverUrl(slug: string): string {
  if (SLUGS_WITHOUT_COVER.has(slug)) return DEFAULT_COVER_URL;
  return `${MARATHON_COVER_BASE_URL}/${slug}.webp`;
}
