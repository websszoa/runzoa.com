"use client"; // 오류 화면은 브라우저 컴포넌트여야 해요

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

// 오류 페이지 — 페이지를 그리는 중에 문제가 생겼을 때 (헤더·푸터는 그대로 보여요)
// retry(): 이 부분을 다시 불러와서 그려요. (Next.js 16.2+ 에서 reset 대신 권장)

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // 나중에 오류 수집 서비스(Sentry 등)를 붙이면 여기서 보내요.
    console.error(error);
  }, [error]);

  return (
    <main className="w-full flex-1">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <span className="flex size-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
          <TriangleAlert className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-6 paperlogy-semibold text-2xl sm:text-3xl">잠시 문제가 생겼어요</h1>
        <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]">
          페이지를 불러오는 중에 오류가 발생했어요. 잠시 후 다시 시도해 주세요.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            다시 시도
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-full border bg-background px-6 nanum-bold text-sm text-muted-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Home className="size-4" aria-hidden="true" />
            홈으로
          </Link>
        </div>
      </div>
    </main>
  );
}
