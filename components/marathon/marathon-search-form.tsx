import Form from "next/form";
import { ArrowRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// 대회 검색창 (메인 히어로 · 검색 결과 페이지 공통)
// 제출하면 /marathon/search?q=검색어 로 이동해요. (next/form: 페이지 새로고침 없이 이동)

export function MarathonSearchForm({
  id,
  defaultValue,
  className,
}: {
  id: string; // 페이지 안에서 겹치지 않는 id (label 연결용)
  defaultValue?: string;
  className?: string;
}) {
  return (
    <Form
      action="/marathon/search"
      role="search"
      className={cn(
        "flex max-w-lg items-center gap-1 rounded-full border border-brand bg-background p-1.5 sm:gap-2 sm:p-2",
        className,
      )}
    >
      <Search aria-hidden="true" className="ml-3 size-5 shrink-0 text-muted-foreground sm:ml-4" />
      <label htmlFor={id} className="sr-only">
        대회명, 지역 또는 장소 검색
      </label>
      <Input
        id={id}
        name="q"
        type="search"
        required
        defaultValue={defaultValue}
        // key: 검색어가 바뀌면 입력칸도 새 값으로 다시 그려요
        key={defaultValue}
        className="h-10 flex-1 border-0 bg-transparent px-2 nanum-regular text-base shadow-none focus-visible:ring-0"
      />
      <Button
        type="submit"
        aria-label="대회 찾아보기"
        className="size-10 shrink-0 rounded-full bg-brand p-0 nanum-bold text-sm text-brand-foreground hover:bg-brand/85 sm:w-auto sm:px-6"
      >
        {/* 모바일: 아이콘만 / sm 이상: 글자 */}
        <ArrowRight aria-hidden="true" className="size-4 sm:hidden" />
        <span className="hidden sm:inline">대회 찾아보기</span>
      </Button>
    </Form>
  );
}
