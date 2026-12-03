import type { Metadata } from "next";
import { Suspense } from "react";

import { UnsubscribeCard } from "@/components/newsletter/unsubscribe-card";
import { Skeleton } from "@/components/ui/skeleton";
import { newsletterIdSchema } from "@/lib/newsletter-unsubscribe";

// 메일의 "구독 취소" 링크로 들어오는 페이지 (/unsubscribe?id=구독자 고유번호)
// 메일 보안 프로그램이 링크를 미리 열어볼 수 있어서, 버튼을 눌러야 취소돼요.

export const metadata: Metadata = {
  title: "뉴스레터 구독 취소",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // 주소에 든 고유번호가 다른 사이트로 전달되지 않게 해요
};

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <main className="flex w-full flex-1 items-center justify-center bg-muted/20 px-4 py-16 sm:py-24">
      <Suspense fallback={<Skeleton className="h-80 w-full max-w-md rounded-2xl" />}>
        <UnsubscribeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function UnsubscribeContent({ searchParams }: Pick<PageProps<"/unsubscribe">, "searchParams">) {
  const id = newsletterIdSchema.safeParse((await searchParams).id);
  return <UnsubscribeCard key={id.data} id={id.success ? id.data : null} />;
}
