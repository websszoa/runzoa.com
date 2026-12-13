"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, MapPin, Tag } from "lucide-react";

import { getDraftMarathonList } from "@/app/admin/actions";
import { MainRowList } from "@/components/main/main-list-item";
import { hasLoginCookie } from "@/lib/auth/login-cookie";
import { getBadgeColor, StatusBadge } from "@/components/marathon/marathon-status-badge";
import { TONES } from "@/components/marathon/marathon-tones";
import { Badge } from "@/components/ui/badge";
import type { DraftMarathon } from "@/lib/marathons";
import { cn } from "@/lib/utils";

// 메인 맨 아래 (관리자만): 개최일이 비어 있어서 상세 페이지가 만들어지지 않은 대회
// 로그인한 사람만 서버에 물어보고, 서버가 관리자 확인을 통과했을 때만 목록을 줘요.
// (로그인 상태 AuthProvider는 헤더만 감싸고 있어서 여기서는 쓸 수 없어요)
// 개최일을 넣고 배포하면 이 목록에서 빠지고 페이지가 생겨요.

const t = TONES.brand;

export function MainDraftMarathons() {
  const [items, setItems] = useState<DraftMarathon[]>([]);

  useEffect(() => {
    if (!hasLoginCookie()) return;
    let active = true;
    void getDraftMarathonList().then((list) => {
      if (active && list) setItems(list);
    });
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // "2026-12-14"

  return (
    <section
      aria-labelledby="draft-marathons-title"
      className={cn("bg-linear-to-b to-background", t.section)}
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          {/* 접수중 섹션과 같은 디자인 (관리자만 보여요) */}
          <Badge className={cn("nanum-bold", getBadgeColor("작성중"))}>작성중</Badge>
          <h2
            id="draft-marathons-title"
            className="mt-2 break-keep paperlogy-semibold text-balance text-3xl leading-[1.15] tracking-tight sm:text-5xl"
          >
            개최일이 비어 있어
            <br />
            페이지가 없는 대회예요!
          </h2>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border bg-background sm:mt-12">
          <div
            className={cn(
              "flex items-center gap-2 border-b px-5 py-3 nanum-regular text-xs text-muted-foreground sm:px-6",
              t.bar,
            )}
          >
            <CalendarCheck className={cn("size-4", t.text)} aria-hidden="true" />
            <p className="flex items-center gap-1">
              <time dateTime={today}>{today.replaceAll("-", ".")}</time>
              기준 작성 중
              <strong className={cn("nanum-bold", t.text)}>
                {items.length.toLocaleString("ko-KR")}개
              </strong>
            </p>
            <p className="ml-auto nanum-bold max-sm:hidden">관리자만 보여요</p>
          </div>

          <MainRowList count={items.length}>
            {items.map((item) => (
              <li key={item.slug} className="min-w-0 bg-background">
                <div
                  className={cn(
                    "group flex min-h-20 min-w-0 items-center gap-2.5 px-3 py-3.5 transition-colors sm:gap-4 sm:px-5",
                    t.rowHover,
                  )}
                >
                  {/* 날짜 자리 (개최일이 없어서 "미정") */}
                  <span className="w-[54px] shrink-0 border-r pr-1.5 text-center sm:w-[74px] sm:pr-4">
                    <span className={cn("block paperlogy-semibold text-base sm:text-lg", t.text)}>
                      미정
                    </span>
                    <span className="block nanum-regular text-[11px] text-muted-foreground">
                      개최일
                    </span>
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <StatusBadge label="작성중" />
                      <h3 className="min-w-0 truncate paperlogy-semibold text-base sm:text-lg">
                        {item.name}
                      </h3>
                    </div>
                    <div className="mt-1 flex min-w-0 items-center gap-3 nanum-regular text-xs text-muted-foreground">
                      <p className="flex shrink-0 items-center gap-1.5">
                        <MapPin className="size-3.5 shrink-0 text-rose-500" aria-hidden="true" />
                        {item.region}
                      </p>
                      <p className="flex min-w-0 items-center gap-1.5">
                        <Tag className="size-3.5 shrink-0 text-violet-500" aria-hidden="true" />
                        <span className="truncate">{item.missing.join(", ")} 미정</span>
                      </p>
                    </div>
                  </div>

                  {/* 오른쪽: JSON에서 찾을 slug */}
                  <span
                    className={cn(
                      "hidden max-w-40 shrink-0 truncate nanum-bold text-[11px] sm:block",
                      t.text,
                    )}
                    title={item.slug}
                  >
                    {item.slug}
                  </span>
                </div>
              </li>
            ))}
          </MainRowList>
        </div>
      </div>
    </section>
  );
}
