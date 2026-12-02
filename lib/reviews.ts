import reviewsData from "@/data/reviews.json";

// 지난 대회 후기 (data/reviews.json)
// - 대회 "시리즈" 단위로 저장해서 해가 바뀌어도 후기가 이어져요.
// - races: 이 후기를 보여줄 대회 상세 페이지 slug 목록 (새 회차가 생기면 여기에 추가)
// - 후기는 런조아가 직접 정리한 문장으로 써요. 블로그 글을 그대로 복사하면
//   저작권 문제가 있고 검색엔진이 중복 콘텐츠로 봐요. 참고한 글은 sources에 링크로 남겨요.
// - summary가 비어 있는 후기는 화면에 나오지 않아요.

export type RaceReview = {
  edition: string; // "제20회"
  year: number; // 2026
  summary: string; // 한두 문장 요약
  good: string[]; // 좋았던 점
  bad: string[]; // 아쉬운 점
  tips: string[]; // 참가 팁
  sources: { title: string; url: string }[]; // 참고한 글 (원문 링크)
};

export type RaceReviewSeries = {
  series: string;
  races: string[];
  searchKeyword: string; // 네이버 블로그 검색어
  reviews: RaceReview[];
};

const ALL_SERIES = reviewsData as RaceReviewSeries[];

/** 대회 상세 페이지에 보여줄 후기 (내용이 있는 것만, 최근 회차부터) */
export function getRaceReviews(slug: string) {
  const series = ALL_SERIES.find((s) => s.races.includes(slug));
  if (!series) return null;

  const reviews = series.reviews
    .filter((r) => r.summary.trim())
    .sort((a, b) => b.year - a.year);
  if (reviews.length === 0) return null;

  return {
    reviews,
    naverBlogUrl: `https://search.naver.com/search.naver?where=blog&query=${encodeURIComponent(series.searchKeyword)}`,
  };
}
