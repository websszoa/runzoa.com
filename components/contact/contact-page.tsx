import type { Metadata } from "next";
import {
  BookOpenText,
  Check,
  CircleAlert,
  ClipboardPlus,
  FilePenLine,
  FileText,
  MessageCircleQuestion,
  type LucideIcon,
} from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { PageNav } from "@/components/page/page-nav";
import { PageTitle } from "@/components/page/page-title";
import { CONTACT_ITEMS, type ContactType, getContactItem } from "@/lib/contact";

// 문의하기 공통 화면 (등록문의 · 문의사항 · 불편신고 · 수정요청)
// 문구는 lib/contact.ts에서 고쳐요.

const ICONS: Record<ContactType, LucideIcon> = {
  registration: ClipboardPlus,
  inquiry: MessageCircleQuestion,
  complaint: CircleAlert,
  correction: FilePenLine,
};

export function getContactMetadata(type: ContactType): Metadata {
  const item = getContactItem(type);
  return {
    title: item.type === "registration" ? "문의하기 · 대회 등록" : `문의하기 · ${item.label}`,
    description: item.description,
    alternates: { canonical: item.href },
  };
}

export function ContactPage({ type }: { type: ContactType }) {
  const item = getContactItem(type);

  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={ICONS[type]}
        eyebrow="RUNZOA SUPPORT"
        title={item.title}
        description={item.description}
      />
      <PageNav
        ariaLabel="문의 유형"
        items={CONTACT_ITEMS.map(({ label, href }) => ({
          label,
          href,
          active: href === item.href,
        }))}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start lg:px-8">
        {/* 왼쪽: 작성 안내 */}
        <section aria-labelledby={`contact-${item.type}-guide-title`} className="lg:sticky lg:top-28">
          <h2
            id={`contact-${item.type}-guide-title`}
            className="flex items-center gap-2 paperlogy-semibold text-xl tracking-tight"
          >
            <FileText aria-hidden="true" className="size-5" />
            {item.guideTitle}
          </h2>
          <p className="mt-4 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
            {item.guideDescription}
          </p>
          <ul className="mt-7 space-y-3">
            {item.guideItems.map((guide) => (
              <li
                key={guide}
                className="flex gap-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand">
                  <Check aria-hidden="true" className="size-3 text-brand-foreground" />
                </span>
                {guide}
              </li>
            ))}
          </ul>

          <div className="mt-9 border-t pt-6">
            <h3 className="flex items-center gap-2 paperlogy-semibold text-xl">
              <BookOpenText aria-hidden="true" className="size-5" />
              문의 처리 안내
            </h3>
            <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
              접수된 문의는 내용을 확인한 후 순차적으로 답변드립니다. 문의 내용에 따라 추가 정보를
              요청할 수 있습니다.
            </p>
          </div>
        </section>

        {/* 오른쪽: 입력 폼 (유형이 바뀌면 새로 시작) */}
        <ContactForm key={item.type} item={item} />
      </div>
    </main>
  );
}
