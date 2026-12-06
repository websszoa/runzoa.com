"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

// 로딩 화면 (예전 runzoa.com과 같은 디자인: 빨간 원 안에서 흰 원이 커져요)
// - 처음 들어올 때: 페이지·글꼴이 준비되고, 들어온 지 0.5초가 지나면 사라져요.
// - 페이지를 이동할 때: 링크를 누르면 바로 나타나고, 새 페이지가 뜬 뒤 누른 지 0.5초가 지나면 사라져요.
// ⚠️ 본문 HTML은 그대로 있고 그 위를 잠깐 덮기만 해요. (검색엔진은 본문을 그대로 읽어요)
//    app/loading.tsx와 달리 본문을 바꿔치기하지 않아요. (SEO: app/marathon/search/loading.tsx 설명 참고)

const MIN_DURATION_MS = 500;
const FADE_DURATION_MS = 300;
const MAX_WAIT_MS = 8000; // 이동이 취소돼도 화면이 계속 덮여 있지 않게

type Phase = "shown" | "closing" | "hidden";

export function PageLoading() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("shown");
  const startedAt = useRef(0); // 처음은 0 = 브라우저가 페이지를 열기 시작한 때 (performance.now 기준)
  const lastPathname = useRef(pathname);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  // 누른 지 0.5초가 지났으면 서서히 사라져요.
  const close = () => {
    clearTimers();
    const remaining = Math.max(0, MIN_DURATION_MS - (performance.now() - startedAt.current));
    timers.current.push(
      window.setTimeout(() => {
        setPhase("closing");
        timers.current.push(window.setTimeout(() => setPhase("hidden"), FADE_DURATION_MS));
      }, remaining),
    );
  };

  const open = () => {
    clearTimers();
    startedAt.current = performance.now();
    setPhase("shown");
    timers.current.push(window.setTimeout(close, MAX_WAIT_MS));
  };

  // 1) 처음 들어올 때: 페이지와 글꼴이 다 받아지면 닫아요.
  useEffect(() => {
    let cancelled = false;
    const pageReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) =>
            window.addEventListener("load", () => resolve(), { once: true }),
          );
    Promise.all([pageReady, document.fonts.ready]).then(() => {
      if (!cancelled) close();
    });
    return () => {
      cancelled = true;
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);

  // 2) 다른 페이지로 가는 링크를 누르면 바로 덮어요.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // 새 탭 열기(Ctrl·⌘·Shift 클릭, 가운데 버튼)는 제외
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      const url = new URL(anchor.href, window.location.href);
      // 다른 사이트 · 같은 페이지(#목차, ?view= 등)는 제외
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) {
        return;
      }
      open();
    };
    // 뒤로·앞으로 가기
    const onPopState = () => {
      if (window.location.pathname !== lastPathname.current) open();
    };

    // capture: Next.js Link가 기본 동작을 막기 전에 먼저 알아채요.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open은 ref만 써요
  }, []);

  // 3) 새 페이지가 화면에 그려지면 닫아요.
  useEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 주소가 바뀔 때만
  }, [pathname]);

  if (phase === "hidden") return null;
  return <LoadingOverlay closing={phase === "closing"} />;
}

/** 덮개 화면 (스크립트가 실행되기 전에도 보이도록 Suspense fallback으로도 써요) */
export function LoadingOverlay({ closing = false }: { closing?: boolean }) {
  return (
    <div
      role="status"
      aria-label="페이지를 불러오는 중"
      className={cn("page-loading", closing && "page-loading--closing")}
    >
      <div className="page-loading-dot" aria-hidden="true" />
    </div>
  );
}
