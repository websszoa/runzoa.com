"use client";

import { useEffect, useState } from "react";

import type { LegalSection } from "@/lib/document";
import { cn } from "@/lib/utils";

// 문서 목차 (PC 왼쪽에 고정, 스크롤 위치에 따라 현재 항목 강조) — runzoa.com과 같은 동작

export function PageDocumentToc({
  title,
  sections,
}: {
  title: string;
  sections: readonly LegalSection[];
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const updateActiveSection = () => {
      const headerOffset = 112;
      let currentId = sections[0]?.id ?? "";
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= headerOffset) currentId = section.id;
        else break;
      }
      setActiveId(currentId);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    window.addEventListener("hashchange", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [sections]);

  return (
    // 화면보다 목차가 길면 목차 안에서 스크롤돼요 (항목이 아래로 잘리지 않게)
    <nav
      aria-label={`${title} 목차`}
      className="sticky top-24 flex max-h-[calc(100dvh-8rem)] flex-col"
    >
      <p className="paperlogy-semibold text-lg">목차</p>
      <ol className="mt-4 min-h-0 overflow-y-auto overscroll-contain pr-2">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(section.id)}
                // 왼쪽 선은 항목 안쪽에 그려요 (바깥으로 당기면 왼쪽이 잘려요)
                className={cn(
                  "block break-keep border-l-2 border-border py-1.5 pl-4 nanum-regular text-sm leading-5 text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand",
                  isActive && "border-brand nanum-bold text-brand",
                )}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
