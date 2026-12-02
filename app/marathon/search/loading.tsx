import { LoaderCircle } from "lucide-react";

// 로딩 화면 — 검색 결과 페이지(/marathon/search)에서만 써요.
//
// ⚠️ app/loading.tsx(루트)에 두지 마세요!
//    루트에 두면 모든 페이지가 "로딩 화면 → 숨겨둔 본문으로 바꿔치기" 구조의 HTML이 돼서,
//    스크립트를 덜 실행하는 검색엔진은 본문 대신 로딩 화면을 볼 수 있어요. (SEO 손해)
//    검색 결과 페이지는 요청 때 만들고 noindex라서 여기서만 써요.

export default function Loading() {
  return (
    <main className="flex w-full flex-1 items-center justify-center px-4 py-32">
      <div role="status" className="flex flex-col items-center gap-3 text-muted-foreground">
        <LoaderCircle className="size-8 animate-spin text-brand" aria-hidden="true" />
        <p className="nanum-regular text-sm">대회를 검색하는 중이에요…</p>
      </div>
    </main>
  );
}
