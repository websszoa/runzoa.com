"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

// 화면 모드 선택 (오른쪽 메뉴 맨 아래)
// 고른 값은 브라우저에 저장돼요. 기본값은 app/layout.tsx의 defaultTheme이에요.
// 메뉴를 열 때만 그려져서, 서버 화면과 달라지는 문제(hydration)가 없어요.

const THEMES = [
  { value: "light", label: "라이트", icon: Sun },
  { value: "dark", label: "다크", icon: Moon },
  { value: "system", label: "시스템", icon: Monitor },
];

export function PageThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="화면 모드"
      className="grid grid-cols-3 gap-1 rounded-lg border bg-muted/50 p-1"
    >
      {THEMES.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            theme === value
              ? "border-border bg-background nanum-bold text-brand"
              : "nanum-regular text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
