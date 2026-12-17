import type { LucideIcon } from "lucide-react";
import { BellRing, CircleAlert, Mail, MailX } from "lucide-react";

import { NewsletterSample } from "@/components/newsletter/newsletter-sample";
import { NewsletterSubscribe } from "@/components/newsletter/newsletter-subscribe";
import { PageTitle } from "@/components/page/page-title";
import { SubscribeNav } from "@/components/subscribe/subscribe-nav";
import { getNewsletterSampleDates } from "@/lib/email/newsletter-issue";

// 뉴스레터 페이지 (/newsletter)
// 왼쪽: 날짜별로 실제 보내는 메일 샘플 · 오른쪽: 구독 버튼 (구독 창은 메인·대회 상세와 같아요)

const NOTES: { icon: LucideIcon; content: string }[] = [
  {
    icon: Mail,
    content:
      "광고성 정보 수신에 동의한 분께만 보내요. 밤 9시부터 아침 8시 사이에는 보내지 않아요.",
  },
  {
    icon: MailX,
    content:
      "메일 아래쪽의 수신거부 링크나 마이페이지에서 언제든 구독을 취소할 수 있어요.",
  },
  {
    icon: CircleAlert,
    content:
      "대회 일정은 주최 측 사정으로 바뀔 수 있어요. 신청 전에 공식 홈페이지를 꼭 확인해 주세요.",
  },
];

export async function NewsletterPage() {
  const dates = await getNewsletterSampleDates();

  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={Mail}
        eyebrow="RUNZOA NEWSLETTER"
        title="러닝 소식을 메일로 받아보세요"
        description="새로운 대회 일정부터 접수 오픈 소식까지, 런조아가 필요한 정보만 한눈에 정리해 드려요."
      />
      <SubscribeNav href="/newsletter" />

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 lg:px-8">
        {/* 왼쪽: 메일 샘플 (모바일에서는 구독 영역 아래) */}
        <div className="min-w-0 max-lg:order-2">
          <NewsletterSample dates={dates} />
        </div>

        {/* 오른쪽: 구독 */}
        <aside className="min-w-0 max-lg:order-1 lg:sticky lg:top-24 lg:self-start">
          {/* 메인 구독 배너(components/main/main-newsletter.tsx)와 같은 디자인 (달리는 러너는 빼요) */}
          <section
            aria-labelledby="newsletter-subscribe-title"
            className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand/8 via-background to-amber-50 dark:to-amber-500/10"
          >
            <div className="relative flex flex-col items-center px-6 py-10 text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-background/80 px-3 py-1.5 paperlogy-semibold text-xs text-brand backdrop-blur-sm">
                <BellRing className="size-3.5" aria-hidden="true" />
                RUNZOA NEWSLETTER
              </p>
              <h2
                id="newsletter-subscribe-title"
                className="mt-5 break-keep paperlogy-semibold text-2xl leading-[1.2] tracking-tight text-balance sm:text-[28px]"
              >
                접수 소식, 이제 놓치지 마세요!
              </h2>
              <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
                매주 월요일, 런조아가 고른 마라톤 소식을 메일로 보내드려요.
                구독은 무료예요.
              </p>
              <NewsletterSubscribe
                source="뉴스레터 페이지"
                label="뉴스레터 구독하기"
                className="mt-6"
              />
            </div>
          </section>

          <section
            aria-labelledby="newsletter-notes-title"
            className="mt-4 rounded-2xl bg-muted/40 px-5 py-5"
          >
            <h2 id="newsletter-notes-title" className="nanum-bold">
              알아두세요
            </h2>
            <ul className="mt-3 space-y-2.5 nanum-regular text-sm leading-5 text-muted-foreground">
              {NOTES.map(({ icon: Icon, content }) => (
                <li key={content} className="flex gap-2">
                  <Icon
                    className="mt-0.5 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="break-keep">{content}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
