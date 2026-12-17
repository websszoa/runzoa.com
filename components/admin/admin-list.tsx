"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react";

import { useAdmin } from "@/components/admin/admin-shell";
import { MemberPanel } from "@/components/member/member-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ADMIN_FILTERS,
  ADMIN_PAGE_SIZE,
  type AdminListData,
  type AdminListItems,
  type AdminListName,
} from "@/lib/admin";
import { cn } from "@/lib/utils";

// 관리자 목록 공통: 검색 + 필터 + 페이지 이동 (문의 · 회원 · 뉴스레터 · 대회)

type Query = { q: string; filter: string; page: number };

export function AdminList<K extends AdminListName>({
  list,
  title,
  description,
  searchPlaceholder,
  emptyText,
  renderItem,
  filterAside,
}: {
  list: K;
  title: string;
  description: string;
  searchPlaceholder: string;
  emptyText: string;
  /** 한 줄. 내용을 바꾼 뒤에는 refresh를 불러 목록과 개수를 새로 불러와요. */
  renderItem: (item: AdminListItems[K], refresh: () => void) => React.ReactNode;
  /** 필터 버튼 줄 오른쪽에 보여줄 내용 (예: 토스 알림 누적 발송 수) */
  filterAside?: React.ReactNode;
}) {
  const { data: summary, reload: reloadSummary } = useAdmin();
  const filters: readonly string[] = ADMIN_FILTERS[list];
  const counts: Record<string, number> = summary.counts[list];

  const [query, setQuery] = useState<Query>({ q: "", filter: filters[0], page: 1 });
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<AdminListData<K> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true; // 검색어나 페이지가 바뀌면 늦게 온 이전 응답은 무시해요
    const params = new URLSearchParams({ ...query, page: String(query.page) });

    void (async () => {
      setStatus("loading");
      try {
        const response = await fetch(`/admin/data/${list}?${params}`, { cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const data: AdminListData<K> = await response.json();
        if (!active) return;

        // 마지막 페이지의 항목이 모두 사라졌으면 앞 페이지로 가요.
        if (data.items.length === 0 && query.page > 1) {
          setQuery((current) => ({ ...current, page: current.page - 1 }));
          return;
        }
        setResult(data);
        setStatus("ready");
      } catch {
        if (active) setStatus("error");
      }
    })();

    return () => {
      active = false;
    };
  }, [list, query, version]);

  const refresh = useCallback(() => {
    setVersion((current) => current + 1);
    void reloadSummary();
  }, [reloadSummary]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    setQuery((current) => ({ ...current, q, page: 1 }));
  };

  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / ADMIN_PAGE_SIZE));

  return (
    <MemberPanel id={`admin-${list}`} title={title} description={description}>
      <div className="space-y-4 border-b py-5">
        <form role="search" onSubmit={handleSearch} className="flex gap-2">
          <Input
            type="search"
            name="q"
            maxLength={50}
            aria-label={`${title} 검색`}
            placeholder={searchPlaceholder}
            className="h-11 rounded-lg px-3 nanum-regular"
          />
          <Button
            type="submit"
            className="h-11 rounded-lg bg-brand px-4 nanum-bold text-brand-foreground hover:bg-brand/90"
          >
            <Search aria-hidden="true" />
            검색
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={`${title} 필터`} className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={query.filter === filter}
                onClick={() => setQuery((current) => ({ ...current, filter, page: 1 }))}
                className={cn(
                  "h-9 cursor-pointer rounded-full border px-3.5 text-sm transition-colors",
                  query.filter === filter
                    ? "border-brand/20 bg-brand/10 nanum-bold text-brand"
                    : "nanum-regular text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {filter} {counts[filter].toLocaleString("ko-KR")}
              </button>
            ))}
          </div>
          {filterAside}
        </div>
      </div>

      <p role="status" className="sr-only">
        {status === "loading" ? "불러오는 중입니다." : result && `${result.total}개를 찾았습니다.`}
      </p>

      {status === "error" ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
          <p role="alert" className="nanum-regular text-sm text-muted-foreground">
            목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
          <Button type="button" variant="outline" className="px-5 nanum-bold" onClick={refresh}>
            다시 시도
          </Button>
        </div>
      ) : !result ? (
        <div className="space-y-3 pt-5" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-16" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <AdminEmpty>{query.q ? `'${query.q}' 검색 결과가 없어요.` : emptyText}</AdminEmpty>
      ) : (
        <ul className={cn("divide-y transition-opacity", status === "loading" && "opacity-50")}>
          {result.items.map((item) => renderItem(item, refresh))}
        </ul>
      )}

      {status !== "error" && result && totalPages > 1 && (
        <nav
          aria-label={`${title} 페이지 이동`}
          className="flex items-center justify-center gap-4 border-t pt-5"
        >
          <PageButton
            label="이전 페이지"
            disabled={status === "loading" || query.page === 1}
            onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}
          >
            <ChevronLeft aria-hidden="true" />
          </PageButton>
          <p className="nanum-regular text-sm text-muted-foreground tabular-nums">
            <strong className="nanum-bold text-foreground">{query.page}</strong> / {totalPages}
          </p>
          <PageButton
            label="다음 페이지"
            disabled={status === "loading" || query.page >= totalPages}
            onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}
          >
            <ChevronRight aria-hidden="true" />
          </PageButton>
        </nav>
      )}
    </MemberPanel>
  );
}

function PageButton({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof Button>) {
  return <Button type="button" variant="outline" size="icon" aria-label={label} {...props} />;
}

export function AdminEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand/5 text-brand">
        <Inbox className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-4 nanum-regular text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
