"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  type LucideIcon,
  Mail,
  MessageCircle,
  Users,
} from "lucide-react";

import { AdminEmpty } from "@/components/admin/admin-list";
import { MemberSummary } from "@/components/admin/admin-members";
import { SubscriberStatusBadge } from "@/components/admin/admin-newsletter";
import { useAdmin } from "@/components/admin/admin-shell";
import { ContactStatusBadge } from "@/components/member/contact-status-badge";
import { formatKoreanDate, MemberPanel } from "@/components/member/member-panel";

// 대시보드 (/admin): 숫자 요약 + 답변이 필요한 문의 + 최근 가입·구독

export function AdminDashboard() {
  const { data } = useAdmin();
  const { contacts, members, newsletter, marathons } = data.counts;

  return (
    <MemberPanel
      id="admin-dashboard"
      title="대시보드"
      description="오늘 확인할 문의와 최근 현황을 모아 봤어요."
    >
      <ul className="grid gap-3 py-6 sm:grid-cols-2">
        <StatCard
          href="/admin/contacts"
          icon={MessageCircle}
          label="답변할 문의"
          value={contacts.대기중 + contacts.처리중}
          unit="건"
          details={[`대기 ${contacts.대기중}`, `처리중 ${contacts.처리중}`, `완료 ${contacts.처리완료}`]}
        />
        <StatCard
          href="/admin/members"
          icon={Users}
          label="활동 회원"
          value={members.활동}
          unit="명"
          details={[
            `이번 달 가입 ${data.newMembersThisMonth}`,
            ...data.providers.map(({ label, count }) => `${label} ${count}`),
          ]}
        />
        <StatCard
          href="/admin/newsletter"
          icon={Mail}
          label="뉴스레터 구독자"
          value={newsletter.구독중}
          unit="명"
          details={[`구독취소 ${newsletter.구독취소}`]}
        />
        <StatCard
          href="/admin/marathons"
          icon={CalendarDays}
          label="예정 대회"
          value={marathons["예정 대회"]}
          unit="개"
          details={[
            `접수중 ${marathons.접수중}`,
            `접수예정 ${marathons.접수예정}`,
            `접수미정 ${marathons.접수미정}`,
          ]}
        />
      </ul>

      <RecentSection
        id="contacts"
        title="답변이 필요한 문의"
        href="/admin/contacts"
        isEmpty={data.waitingContacts.length === 0}
        emptyText="모든 문의에 답변했어요."
      >
        {data.waitingContacts.map((contact) => (
          <li key={contact.id} className="py-4">
            <p className="flex flex-wrap items-center gap-2 nanum-regular text-xs text-muted-foreground">
              <ContactStatusBadge status={contact.status} />
              {contact.type}
              <span aria-hidden="true">·</span>
              {formatKoreanDate(contact.createdAt)}
            </p>
            <p className="mt-2 truncate nanum-bold text-[15px]">{contact.title}</p>
          </li>
        ))}
      </RecentSection>

      <div className="grid xl:grid-cols-2 xl:gap-10">
        <RecentSection
          id="members"
          title="최근 가입"
          href="/admin/members"
          isEmpty={data.recentMembers.length === 0}
          emptyText="아직 가입한 회원이 없어요."
        >
          {data.recentMembers.map((member) => (
            <li key={member.id} className="flex items-center gap-3 py-3">
              <MemberSummary member={member} />
              <span className="shrink-0 nanum-regular text-xs text-muted-foreground">
                {member.provider}
              </span>
            </li>
          ))}
        </RecentSection>
        <RecentSection
          id="subscribers"
          title="최근 구독"
          href="/admin/newsletter"
          isEmpty={data.recentSubscribers.length === 0}
          emptyText="아직 구독자가 없어요."
        >
          {data.recentSubscribers.map((subscriber) => (
            <li key={subscriber.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate nanum-bold text-[15px]">{subscriber.email}</p>
                <p className="truncate nanum-regular text-sm text-muted-foreground">
                  {subscriber.source}
                </p>
              </div>
              <SubscriberStatusBadge status={subscriber.status} />
            </li>
          ))}
        </RecentSection>
      </div>
    </MemberPanel>
  );
}

function StatCard({
  href,
  icon: Icon,
  label,
  value,
  unit,
  details,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  value: number;
  unit: string;
  details: string[];
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        className="flex h-full flex-col rounded-xl border p-5 transition-colors hover:border-brand/30 hover:bg-brand/5"
      >
        <span className="flex items-center justify-between nanum-regular text-sm text-muted-foreground">
          {label}
          <Icon className="size-4 text-brand" aria-hidden="true" />
        </span>
        <span className="mt-2 paperlogy-semibold text-3xl tabular-nums">
          {value.toLocaleString("ko-KR")}
          <span className="ml-0.5 text-base">{unit}</span>
        </span>
        <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 nanum-regular text-xs text-muted-foreground">
          {details.map((detail) => (
            <span key={detail}>{detail}</span>
          ))}
        </span>
      </Link>
    </li>
  );
}

function RecentSection({
  id,
  title,
  href,
  isEmpty,
  emptyText,
  children,
}: {
  id: string;
  title: string;
  href: string;
  isEmpty: boolean;
  emptyText: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`admin-recent-${id}`} className="min-w-0 border-t pt-6 pb-4">
      <div className="flex items-center justify-between">
        <h3 id={`admin-recent-${id}`} className="paperlogy-semibold text-lg">
          {title}
        </h3>
        <Link
          href={href}
          scroll={false}
          aria-label={`${title} 전체보기`}
          className="flex items-center gap-0.5 nanum-regular text-sm text-muted-foreground transition-colors hover:text-brand"
        >
          전체보기
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {isEmpty ? <AdminEmpty>{emptyText}</AdminEmpty> : <ul className="mt-2 divide-y">{children}</ul>}
    </section>
  );
}
