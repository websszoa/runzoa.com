import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { History, Search } from "lucide-react";

import { MarathonExplorer } from "@/components/marathon/marathon-explorer";
import {
  MarathonListItem,
  MarathonRowList,
} from "@/components/marathon/marathon-list-item";
import { MarathonPageHeader } from "@/components/marathon/marathon-page-header";
import { MarathonSearchForm } from "@/components/marathon/marathon-search-form";
import { getKoreanToday, searchMarathons, toListData } from "@/lib/marathons";

// 대회 검색 결과 (/marathon/search?q=검색어)
// ⚠️ SEO: 검색 결과 페이지는 색인하지 않아요. (검색어마다 비슷한 페이지가 끝없이 생기는 것 방지)
//         링크는 따라가게(follow) 해서 결과 속 대회 상세 페이지는 계속 수집돼요.

export const metadata: Metadata = {
  title: "마라톤 대회 검색",
  description: "대회명, 지역, 장소, 종목으로 전국 마라톤·트레일러닝 대회를 찾아보세요.",
  robots: { index: false, follow: true },
};

// 검색 예시 (검색어가 없거나 결과가 없을 때)
const SUGGESTIONS = ["서울", "부산", "제주", "하프", "10km", "트레일", "벚꽃"];
const MAX_QUERY_LENGTH = 50;
const MAX_PAST_RESULTS = 20;

type SearchParams = PageProps<"/marathon/search">["searchParams"];

async function readQuery(searchParams: SearchParams): Promise<string> {
  const { q } = await searchParams;
  const value = Array.isArray(q) ? q[0] : q;
  return (value ?? "").trim().slice(0, MAX_QUERY_LENGTH);
}

export default function MarathonSearchPage({ searchParams }: PageProps<"/marathon/search">) {
  return (
    <main className="w-full flex-1">
      <MarathonPageHeader
        crumbs={[
          { name: "대회일정", href: "/marathon" },
          { name: "검색", href: "/marathon/search" },
        ]}
        heading="마라톤 대회 검색"
        description="대회명, 지역, 장소, 종목으로 찾아보세요. 여러 단어를 띄어 쓰면 모두 포함된 대회를 찾아요. (예: 서울 하프)"
      >
        {/* 검색어는 주소에서 읽기 때문에 Suspense 안에서 그려요 */}
        <Suspense fallback={<MarathonSearchForm id="search-page-query" />}>
          <SearchBox searchParams={searchParams} />
        </Suspense>
      </MarathonPageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Suspense
          fallback={
            <p className="nanum-regular text-sm text-muted-foreground" aria-live="polite">
              검색하는 중이에요…
            </p>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function SearchBox({ searchParams }: { searchParams: SearchParams }) {
  const query = await readQuery(searchParams);
  return <MarathonSearchForm id="search-page-query" defaultValue={query} />;
}

/** 검색 + 곧 열리는 대회 / 지난 대회로 나누기 (요청마다 현재 시각 기준) */
function getSearchResults(query: string) {
  const now = Date.now();
  const today = getKoreanToday(now);
  const results = searchMarathons(query);

  return {
    today,
    total: results.length,
    upcoming: results
      .filter((m) => m.event.startDate >= today)
      .map((m) => toListData(m, now)),
    past: results
      .filter((m) => m.event.startDate < today)
      .sort((a, b) => b.event.startDate.localeCompare(a.event.startDate))
      .slice(0, MAX_PAST_RESULTS)
      .map((m) => toListData(m)),
  };
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const query = await readQuery(searchParams);

  if (!query) {
    return (
      <EmptyState
        title="어떤 대회를 찾고 계신가요?"
        message="대회명, 지역, 장소를 입력해 보세요."
      />
    );
  }

  // 검색 결과는 요청할 때마다 현재 시각 기준으로 계산해요. (미리 만들어 두지 않음)
  await connection();
  const { today, upcoming, past, total } = getSearchResults(query);

  if (total === 0) {
    return (
      <EmptyState
        title={`'${query}' 검색 결과가 없어요.`}
        message="띄어쓰기를 바꾸거나 다른 검색어로 찾아보세요."
      />
    );
  }

  return (
    <div className="space-y-14">
      {/* 곧 열리는 대회 (목록 / 카드 보기) */}
      {upcoming.length > 0 && (
        <MarathonExplorer
          items={upcoming}
          today={today}
          title={`'${query}' 검색 결과`}
          countLabel="곧 열리는 대회가"
          flatLabel="개최일이 가까운 순"
        />
      )}

      {/* 지난 대회 (최근 순) */}
      {past.length > 0 && (
        <section
          aria-labelledby="search-past-title"
          className="overflow-hidden rounded-2xl border bg-background"
        >
          <div className="flex items-center gap-2 border-b bg-muted/40 px-5 py-3 nanum-regular text-xs text-muted-foreground sm:px-6">
            <History className="size-4" aria-hidden="true" />
            <h2 id="search-past-title" className="flex items-center gap-1">
              {upcoming.length === 0 && `'${query}' `}지난 대회
              <strong className="nanum-bold text-foreground">{past.length}개</strong>
            </h2>
          </div>
          <MarathonRowList count={past.length} ordered>
            {past.map((m) => (
              <li key={m.slug} className="min-w-0 bg-background">
                <MarathonListItem item={m} />
              </li>
            ))}
          </MarathonRowList>
        </section>
      )}
    </div>
  );
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-2xl border border-dashed px-6 py-16 text-center">
      <Search className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
      <p className="mt-4 paperlogy-semibold text-xl">{title}</p>
      <p className="mt-1 nanum-regular text-sm text-muted-foreground">{message}</p>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((word) => (
          <li key={word}>
            <Link
              href={`/marathon/search?q=${encodeURIComponent(word)}`}
              className="inline-flex rounded-full border bg-background px-3 py-1.5 nanum-regular text-sm text-muted-foreground transition-colors hover:border-brand hover:text-brand"
            >
              {word}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 nanum-regular text-sm text-muted-foreground">
        또는{" "}
        <Link href="/marathon" className="nanum-bold text-foreground underline-offset-4 hover:underline">
          전체 대회 일정
        </Link>
        에서 둘러보세요.
      </p>
    </div>
  );
}
