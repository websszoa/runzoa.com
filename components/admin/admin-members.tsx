"use client";

import { AdminList } from "@/components/admin/admin-list";
import { formatKoreanDate } from "@/components/member/member-panel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { AdminMember } from "@/lib/admin";

// 회원 관리 (/admin/members): 가입 정보와 방문 횟수 확인 (보기만 해요)

export function AdminMembers() {
  return (
    <AdminList
      list="members"
      title="회원 관리"
      description="가입한 회원의 정보와 방문 횟수를 확인할 수 있어요."
      searchPlaceholder="이름, 이메일"
      emptyText="해당하는 회원이 없어요."
      renderItem={(member) => (
        <li key={member.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
          <MemberSummary member={member} />
          <dl className="flex w-full gap-4 pl-14 nanum-regular text-xs text-muted-foreground sm:w-auto sm:pl-0">
            <div>
              <dt className="sr-only">로그인 방식</dt>
              <dd>{member.provider}</dd>
            </div>
            <div>
              <dt className="sr-only">방문 횟수</dt>
              <dd className="tabular-nums">{member.visitCount.toLocaleString("ko-KR")}번 방문</dd>
            </div>
            <div>
              <dt className="sr-only">가입일</dt>
              <dd className="tabular-nums">{formatKoreanDate(member.createdAt)}</dd>
            </div>
          </dl>
        </li>
      )}
    />
  );
}

/** 프로필 사진 + 이름 + 이메일 (대시보드에서도 써요) */
export function MemberSummary({ member }: { member: AdminMember }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <Avatar className="size-11 shrink-0">
        {member.avatarUrl && (
          <AvatarImage src={member.avatarUrl} alt="" referrerPolicy="no-referrer" />
        )}
        <AvatarFallback className="bg-brand/10 paperlogy-semibold text-brand">
          {member.fullName.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 nanum-bold text-[15px]">
          <span className="truncate">{member.fullName}</span>
          {member.isAdmin && (
            <Badge className="bg-brand/10 nanum-regular text-brand">관리자</Badge>
          )}
          {member.isDeleted && (
            <Badge variant="secondary" className="nanum-regular text-muted-foreground">
              탈퇴
            </Badge>
          )}
        </p>
        <p className="truncate nanum-regular text-sm text-muted-foreground">
          {member.email ?? "이메일 없음"}
        </p>
      </div>
    </div>
  );
}
