"use client";

import { cn } from "@/lib/utils";
import { CalendarPlus, Check, LoaderCircle } from "lucide-react";
import type { MarathonListData } from "@/lib/marathons";
import type { CalendarAdd } from "@/components/calendar/use-calendar-add";

// 톡캘린더 추가 버튼 (대회일을 추가해요)
// ⚠️ 지금은 쓰는 곳이 없어요. 목록에서는 뺐고, 대회 상세 페이지에 넣을 예정이에요.
// row: 글씨 + 동그라미 · badge: 배지 모양
// 톡캘린더를 연결한 회원에게만 보이고, 누르면 추가 창(dialog-calendar-add.tsx)이 열려요.

export function KakaoCalendarButton({
  item,
  adder,
  variant,
  className,
}: {
  item: MarathonListData;
  adder: CalendarAdd;
  variant: "row" | "badge";
  className?: string;
}) {
  const isAdding = adder.isAdding(item.slug);
  const isAdded = adder.isAdded(item.slug);

  const Icon = isAdded ? Check : isAdding ? LoaderCircle : CalendarPlus;
  const icon = (
    <Icon
      className={cn("size-3.5 shrink-0", isAdding && "animate-spin")}
      aria-hidden="true"
    />
  );
  const label = isAdded ? (
    "추가됨"
  ) : isAdding ? (
    "추가 중"
  ) : (
    "추가"
  );
  // 추가 전: 노란 테두리 + 노란 아이콘 · 추가 후: 노란 배경에 체크
  const color = isAdded
    ? "border-[#FEE500] bg-[#FEE500] text-[#191919]"
    : "border-yellow-400 bg-background text-yellow-500 group-hover/add:bg-[#FEE500] group-hover/add:text-[#191919]";

  return (
    <button
      type="button"
      onClick={() => adder.add(item)}
      disabled={isAdded || adder.isBusy}
      title={isAdded ? "톡캘린더에 추가한 대회" : "카카오톡 캘린더에 추가"}
      aria-label={`${item.name} ${
        isAdded
          ? "톡캘린더에 추가됨"
          : isAdding
            ? "톡캘린더에 추가하는 중"
            : "카카오톡 캘린더에 추가"
      }`}
      className={cn(
        "group/add cursor-pointer whitespace-nowrap nanum-bold outline-none focus-visible:ring-3 focus-visible:ring-ring",
        isAdded ? "disabled:cursor-default" : "disabled:cursor-wait",
        variant === "row"
          ? "flex flex-col items-center justify-center gap-1.5 rounded-lg text-[11px]"
          : cn(
              // 배지는 작아서 누를 수 있는 범위를 위아래로 넓혀요.
              "relative inline-flex h-5 items-center gap-1 rounded-full border px-2 text-xs after:absolute after:-inset-2",
              color,
            ),
        className,
      )}
    >
      {variant === "row" ? (
        <>
          <span className="text-yellow-600 dark:text-yellow-400">{label}</span>
          <span
            className={cn(
              "flex size-7 items-center justify-center rounded-full border transition-colors",
              color,
            )}
          >
            {icon}
          </span>
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  );
}
