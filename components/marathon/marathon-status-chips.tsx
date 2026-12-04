import Link from "next/link";
import { cn } from "@/lib/utils";
import { getBadgeColor } from "@/components/marathon/marathon-status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// 접수 상태 칩 (개수 + 마우스를 올리면 설명 툴팁)
const STATUS_TOOLTIPS: Record<string, string> = {
  접수중: "현재 접수하고 있어요.",
  접수예정: "접수 날짜가 나왔어요!",
  접수미정: "아직 접수 날짜가 안 나왔어요.",
  접수마감: "아쉽게도 접수가 끝났어요.",
};

export type StatusChip = {
  label: string; // "접수중" 등
  count: number;
  href?: string; // 전용 페이지 링크 (없으면 글자만)
  current?: boolean; // 지금 보고 있는 페이지면 강조
};

// 지금 보고 있는 페이지 칩: 배지 색의 연한 배경
const CURRENT_CLASS: Record<string, string> = {
  접수중: "border-brand/30 bg-brand/10",
  접수예정: "border-blue-500/30 bg-blue-500/10",
  접수미정: "border-emerald-600/30 bg-emerald-600/10",
  접수마감: "border-gray-400/40 bg-gray-400/15",
};

const CHIP_CLASS =
  "inline-flex items-center gap-2 rounded-full border bg-background py-1.5 pr-3.5 pl-1.5 nanum-regular text-sm transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MarathonStatusChips({ chips }: { chips: StatusChip[] }) {
  return (
    <TooltipProvider>
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => {
          const content = (
            <>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs",
                  getBadgeColor(chip.label),
                )}
              >
                {chip.label}
              </span>
              {chip.count.toLocaleString("ko-KR")}개
            </>
          );

          return (
            <li key={chip.label}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    chip.href ? (
                      <Link
                        href={chip.href}
                        aria-current={chip.current ? "page" : undefined}
                        className={cn(
                          CHIP_CLASS,
                          chip.current && CURRENT_CLASS[chip.label],
                        )}
                      />
                    ) : (
                      // 전용 페이지가 없는 상태는 키보드로도 툴팁을 볼 수 있게 focus만 가능하게
                      <span
                        tabIndex={0}
                        className={cn(CHIP_CLASS, "cursor-default")}
                      />
                    )
                  }
                >
                  {content}
                </TooltipTrigger>
                <TooltipContent className="nanum-regular">
                  {STATUS_TOOLTIPS[chip.label]}
                </TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </TooltipProvider>
  );
}
