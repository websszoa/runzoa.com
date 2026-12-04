"use client";

import { useState, useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";

import { deleteContact, saveContact } from "@/app/admin/actions";
import { AdminConfirm } from "@/components/dialog/dialog-admin-confirm";
import { AdminList } from "@/components/admin/admin-list";
import { ContactStatusBadge } from "@/components/member/contact-status-badge";
import { formatKoreanDate } from "@/components/member/member-panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AdminContact } from "@/lib/admin";
import { CONTACT_STATUSES, type ContactStatus } from "@/lib/contact";

// 문의 관리 (/admin/contacts): 누르면 내용이 펼쳐지고 바로 답변할 수 있어요.

export function AdminContacts() {
  return (
    <AdminList
      list="contacts"
      title="문의 관리"
      description="문의를 누르면 내용을 확인하고 바로 답변할 수 있어요."
      searchPlaceholder="제목, 이름, 이메일, 내용"
      emptyText="해당하는 문의가 없어요."
      renderItem={(contact, refresh) => (
        <ContactRow key={contact.id} contact={contact} onChanged={refresh} />
      )}
    />
  );
}

function ContactRow({ contact, onChanged }: { contact: AdminContact; onChanged: () => void }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
              <ContactStatusBadge status={contact.status} />
              {contact.type}
              <span aria-hidden="true">·</span>
              {contact.name}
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
            <dl className="mt-4 space-y-1 border-t pt-3 text-muted-foreground">
              <div className="flex gap-3">
                <dt className="w-16 shrink-0">이메일</dt>
                <dd className="min-w-0 break-all">
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-brand underline underline-offset-4"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
              {contact.relatedUrl && (
                <div className="flex gap-3">
                  <dt className="w-16 shrink-0">관련 주소</dt>
                  <dd className="min-w-0 break-all">
                    <a
                      href={contact.relatedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand underline underline-offset-4"
                    >
                      {contact.relatedUrl}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
          <ReplyForm contact={contact} onChanged={onChanged} />
        </div>
      </details>
    </li>
  );
}

function ReplyForm({ contact, onChanged }: { contact: AdminContact; onChanged: () => void }) {
  const [status, setStatus] = useState<ContactStatus>(contact.status);
  const [reply, setReply] = useState(contact.reply ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const willSend = reply.trim() !== "" && reply.trim() !== (contact.reply ?? "").trim();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const result = await saveContact(contact.id, status, reply);
        if (!result.success) {
          setError(result.message);
          return;
        }
        if (willSend) setStatus("처리완료");
        toast.success(result.message);
        onChanged();
      } catch {
        setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-lg bg-brand/5 p-4">
      <Label htmlFor={`reply-${contact.id}`} className="nanum-bold text-sm text-brand">
        런조아 답변
        {contact.repliedAt && (
          <span className="nanum-regular text-xs text-muted-foreground">
            {formatKoreanDate(contact.repliedAt)}
          </span>
        )}
      </Label>
      <Textarea
        id={`reply-${contact.id}`}
        value={reply}
        onChange={(event) => setReply(event.target.value)}
        maxLength={5000}
        disabled={isPending}
        placeholder="답변을 입력해 주세요."
        aria-describedby={`reply-${contact.id}-help`}
        className="mt-2 min-h-32 bg-background nanum-regular leading-6"
      />
      <p id={`reply-${contact.id}-help`} className="mt-2 break-keep text-xs text-muted-foreground">
        {willSend
          ? "저장하면 처리완료로 바뀌고, 문의한 분에게 답변 메일이 가요."
          : "답변을 새로 쓰거나 고쳐서 저장하면 문의한 분에게 메일이 가요."}
      </p>

      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Select
          value={willSend ? "처리완료" : status}
          onValueChange={(value) => value && setStatus(value)}
          disabled={isPending || willSend}
        >
          <SelectTrigger aria-label="처리 상태" className="w-28 bg-background nanum-regular">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {CONTACT_STATUSES.map((value) => (
              <SelectItem key={value} value={value} className="nanum-regular">
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="submit"
          disabled={isPending}
          className="bg-brand px-4 nanum-bold text-brand-foreground hover:bg-brand/90"
        >
          {isPending ? "저장 중..." : willSend ? "답변 보내기" : "저장"}
        </Button>
        <div className="ml-auto">
          <AdminConfirm
            label="삭제"
            title="문의를 삭제할까요?"
            description="문의 내용과 답변이 모두 지워지고 되돌릴 수 없어요."
            target={contact.title}
            destructive
            disabled={isPending}
            action={() => deleteContact(contact.id)}
            onDone={onChanged}
          />
        </div>
      </div>
    </form>
  );
}
