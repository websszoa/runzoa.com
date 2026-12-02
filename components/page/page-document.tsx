import type { LucideIcon } from "lucide-react";

import { PageDocumentToc } from "@/components/page/page-document-toc";
import { PageNav } from "@/components/page/page-nav";
import { PageTitle } from "@/components/page/page-title";
import type { LegalDocument } from "@/lib/document";

// 문서 페이지 공통 틀 (소개 · 공지사항 · 운영정책 · 개인정보처리방침 · 이용약관)
// runzoa.com과 같은 디자인: 제목 영역 → 탭 메뉴 → (PC) 왼쪽 목차 + 본문

// 탭 메뉴 순서 (이용약관은 탭에 없고 푸터에서 들어가요)
const DOCUMENT_LINKS = [
  { label: "소개", href: "/about" },
  { label: "공지사항", href: "/notice" },
  { label: "이용약관", href: "/terms" },
  { label: "운영정책", href: "/policy" },
  { label: "개인정보", href: "/privacy" },
];

export function PageDocument({
  document,
  icon,
  href,
}: {
  document: LegalDocument;
  icon: LucideIcon;
  href: string; // 지금 페이지 주소 (탭 메뉴 강조용)
}) {
  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={icon}
        eyebrow={document.eyebrow}
        title={document.title}
        description={document.description}
      />
      <PageNav
        ariaLabel="정책 문서"
        items={DOCUMENT_LINKS.map((item) => ({
          ...item,
          active: item.href === href,
        }))}
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:px-8 lg:py-16">
        <aside className="hidden lg:block">
          <PageDocumentToc
            title={document.title}
            sections={document.sections}
          />
        </aside>

        <div className="min-w-0">
          {/* 모바일 목차 */}
          <details className="mb-8 rounded-sm border bg-muted/20 p-4 lg:hidden">
            <summary className="cursor-pointer paperlogy-semibold text-base">
              목차 보기
            </summary>
            <ol className="mt-4 grid gap-2 border-t pt-4 sm:grid-cols-2">
              {document.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block py-1 nanum-regular text-sm leading-6 text-muted-foreground hover:text-brand"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </details>

          <article className="divide-y">
            {document.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-24 py-9 first:pt-0 last:pb-0"
              >
                <h2
                  id={`${section.id}-title`}
                  className="paperlogy-semibold text-xl tracking-tight sm:text-2xl"
                >
                  {section.title}
                </h2>
                <div className="mt-4 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.items && (
                    <ul className="space-y-1 pt-1 sm:space-y-2">
                      {section.items.map((item) => (
                        <li
                          key={item}
                          className="flex gap-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 size-1 shrink-0 rounded-full bg-brand"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
            <footer className="mt-10 pt-6 text-right nanum-regular text-sm text-muted-foreground">
              {document.dateLabel ?? "시행일"} : {document.effectiveDate}
            </footer>
          </article>
        </div>
      </div>
    </main>
  );
}
