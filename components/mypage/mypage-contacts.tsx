"use client";

import Link from "next/link";
import { ChevronDown, MessageCircle, PenLine } from "lucide-react";

import { ContactStatusBadge } from "@/components/member/contact-status-badge";
import { formatKoreanDate, MemberPanel } from "@/components/member/member-panel";
import { useMyPage } from "@/components/mypage/mypage-shell";
import { Button } from "@/components/ui/button";
import type { MyContact } from "@/lib/mypage";

// 문의 내역 (/mypage/contacts): 누르면 내가 쓴 내용과 답변이 펼쳐져요.

export function MyPageContacts() {
  const { data } = useMyPage();
  const { contacts, contactCount } = data;

  return (
    <MemberPanel
      id="contacts"
      title="문의 내역"
      description="문의를 누르면 작성한 내용과 답변을 볼 수 있어요."
      action={
        <Button
          size="lg"
          nativeButton={false}
          className="w-fit shrink-0 bg-brand px-4 nanum-bold text-brand-foreground hover:bg-brand/85"
          render={<Link href="/contact/inquiry" />}
        >
          <PenLine aria-hidden="true" />
          문의하기
        </Button>
      }
    >
      {contacts.length > 0 ? (
        <ul className="divide-y">
          {contacts.map((contact) => (
            <ContactRow key={contact.id} contact={contact} />
          ))}
        </ul>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand/5 text-brand">
            <MessageCircle className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 paperlogy-semibold text-base">아직 접수한 문의가 없어요.</p>
          <p className="mt-1 break-keep nanum-regular text-sm text-muted-foreground">
            궁금한 점이 있다면 언제든 편하게 남겨주세요.
          </p>
        </div>
      )}

      {contactCount > contacts.length && (
        <p className="border-t pt-5 text-center nanum-regular text-sm text-muted-foreground">
          최근 {contacts.length}건만 보여드려요. (전체 {contactCount}건)
        </p>
      )}
    </MemberPanel>
  );
}

function ContactRow({ contact }: { contact: MyContact }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
              <ContactStatusBadge status={contact.status} />
              {contact.type}
              <span aria-hidden="true">·</span>
              {formatKoreanDate(contact.createdAt)}
            </span>
            <span className="mt-2 block truncate nanum-bold text-[15px] group-open:whitespace-normal group-hover:text-brand">
              {contact.title}
            </span>
          </span>
          <ChevronDown
            className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="space-y-3 pb-6 nanum-regular text-sm leading-6">
          <div className="rounded-lg bg-muted/50 p-4">
            <h3 className="nanum-bold">문의 내용</h3>
            <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
              {contact.content}
            </p>
          </div>
          <div className="rounded-lg bg-brand/5 p-4">
            <h3 className="nanum-bold text-brand">
              런조아 답변
              {contact.repliedAt && (
                <span className="ml-2 nanum-regular text-xs text-muted-foreground">
                  {formatKoreanDate(contact.repliedAt)}
                </span>
              )}
            </h3>
            <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
              {contact.reply ?? "아직 등록된 답변이 없어요."}
            </p>
          </div>
        </div>
      </details>
    </li>
  );
}
