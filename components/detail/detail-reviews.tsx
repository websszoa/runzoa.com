import { ExternalLink, Lightbulb, MessageSquareQuote, ThumbsDown, ThumbsUp } from "lucide-react";

import type { RaceReview } from "@/lib/reviews";
import { cn } from "@/lib/utils";

// 대회 상세 — 지난 대회 후기 (data/reviews.json, 런조아가 정리한 요약)
// "○○ 마라톤 후기" 검색에 대응하는 고유 콘텐츠예요.
// ⚠️ 런조아가 직접 정리한 글이라 별점·리뷰 구조화 데이터(Review)는 넣지 않아요.
//    (사용자가 직접 쓴 후기가 아닌 걸 리뷰로 표시하면 Google 정책 위반)

export function DetailReviews({
  raceName,
  reviews,
  naverBlogUrl,
}: {
  raceName: string;
  reviews: RaceReview[];
  naverBlogUrl: string;
}) {
  return (
    <section aria-labelledby="detail-reviews-title" className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6">
        <MessageSquareQuote className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <h2 id="detail-reviews-title" className="paperlogy-semibold text-lg">
          지난 대회 후기
        </h2>
        <span className="rounded-full bg-muted px-2 py-0.5 nanum-bold text-[11px] text-muted-foreground">
          런조아 정리
        </span>
        <a
          href={naverBlogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex h-6 items-center gap-1 rounded-full border border-[#03c75a]/50 px-2.5 nanum-bold text-xs text-[#03a94f] transition-colors hover:bg-[#03c75a]/10"
        >
          <span className="hidden sm:inline">네이버 블로그</span> 후기 더 보기
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      </div>

      <div className="divide-y">
        {reviews.map((review) => (
          <article key={`${review.edition}-${review.year}`} className="p-5 md:p-6">
            <h3 className="paperlogy-semibold text-base">
              {review.year}년 {review.edition} {raceName.replace(/^(20\d{2}\s*)?(제\s*\d+\s*회\s*)?/, "")} 이야기
            </h3>
            <p className="mt-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
              {review.summary}
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <ReviewList
                title="좋았던 점"
                items={review.good}
                icon={<ThumbsUp className="size-4" aria-hidden="true" />}
                tone="text-blue-600 bg-blue-500/5"
              />
              <ReviewList
                title="아쉬운 점"
                items={review.bad}
                icon={<ThumbsDown className="size-4" aria-hidden="true" />}
                tone="text-rose-600 bg-rose-500/5"
              />
              <ReviewList
                title="참가 팁"
                items={review.tips}
                icon={<Lightbulb className="size-4" aria-hidden="true" />}
                tone="text-amber-600 bg-amber-500/5"
              />
            </div>

            {review.sources.length > 0 && (
              <div className="mt-5 nanum-regular text-xs text-muted-foreground">
                <p className="nanum-bold">참고한 글</p>
                <ul className="mt-1 space-y-0.5">
                  {review.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {source.title}
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function ReviewList({
  title,
  items,
  icon,
  tone,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
  tone: string; // 글자색 + 배경색
}) {
  if (items.length === 0) return null;
  return (
    <div className={cn("rounded-xl px-4 py-3", tone.split(" ")[1])}>
      <h4 className={cn("flex items-center gap-1.5 nanum-bold text-sm", tone.split(" ")[0])}>
        {icon}
        {title}
      </h4>
      <ul className="mt-2 space-y-1 nanum-regular text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true">•</span>
            <span className="break-keep leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
