"use client";

import { useState } from "react";
import { ChevronDown, LoaderCircle } from "lucide-react";

import { MarathonExplorer } from "@/components/marathon/marathon-explorer";
import type { MarathonListData } from "@/lib/marathons";

// 대회일정 — "지난 대회 보기" 버튼: 누르면 지난 대회를 불러와서 아래에 월별로 펼쳐요 (최근 달부터)

export function MarathonPastSection({ today, count }: { today: string; count: number }) {
  const [items, setItems] = useState<MarathonListData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/marathon/past");
      if (!res.ok) throw new Error(String(res.status));
      setItems(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (items) {
    return (
      <section className="mt-14" aria-label="지난 대회">
        <MarathonExplorer
          items={items}
          today={today}
          title="지난 대회"
          countLabel="지난 대회가"
          tone="gray"
        />
      </section>
    );
  }

  return (
    <div className="mt-14 flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={load}
        disabled={loading}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border bg-background px-6 nanum-bold text-sm transition-colors hover:bg-muted disabled:opacity-60"
      >
        {loading ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4" aria-hidden="true" />
        )}
        지난 대회 보기
        <span className="nanum-regular text-muted-foreground">
          {count.toLocaleString("ko-KR")}개
        </span>
      </button>
      {error && (
        <p role="alert" className="nanum-regular text-sm text-destructive">
          지난 대회를 불러오지 못했어요. 다시 눌러 주세요.
        </p>
      )}
    </div>
  );
}
