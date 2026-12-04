"use client";

import { useState } from "react";
import { ChevronRight, LogIn, LogOut, Medal } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { LoginDialog } from "@/components/dialog/dialog-login";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { logout } from "@/lib/auth/logout";
import { APP_NAME } from "@/lib/constants";
import { getRandomFace } from "@/lib/face";
import { SHEET_ROW_CLASS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

// 헤더에서 로그인 상태에 따라 바뀌는 부분 (나머지 헤더는 서버 컴포넌트 그대로)

/** 메뉴 버튼 안: 비회원은 메달 아이콘, 회원은 프로필 사진 */
export function HeaderMenuIcon() {
  const { profile } = useAuth();
  if (!profile)
    return <Medal className="size-4 sm:size-5" aria-hidden="true" />;

  return (
    <Avatar className="size-full">
      {profile.avatarUrl && (
        <AvatarImage
          src={profile.avatarUrl}
          alt=""
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback className="bg-brand paperlogy-semibold text-brand-foreground">
        {profile.fullName.charAt(0)}
      </AvatarFallback>
    </Avatar>
  );
}

/** 사이드 메뉴 맨 아래 줄: 로그인 / 로그아웃 */
export function HeaderAuthRow() {
  const { profile } = useAuth();
  const className = cn(SHEET_ROW_CLASS, "w-[calc(100%-1rem)] cursor-pointer");
  const Icon = profile ? LogOut : LogIn;
  const content = (
    <>
      <span className="flex items-center gap-3">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="nanum-regular">{profile ? "로그아웃" : "로그인"}</span>
      </span>
      <ChevronRight className="size-4" aria-hidden="true" />
    </>
  );

  if (!profile) {
    return (
      <LoginDialog trigger={<button type="button" className={className} />}>{content}</LoginDialog>
    );
  }
  return (
    <button type="button" onClick={logout} className={className}>
      {content}
    </button>
  );
}

/** 사이드 메뉴 위쪽: 프로필과 인사말 */
export function HeaderProfile() {
  const { profile } = useAuth();
  // 메뉴를 열 때마다 새로 그려져서, 열 때마다 다른 얼굴이 나와요.
  const [face] = useState(getRandomFace);
  const image = profile ? profile.avatarUrl : face;

  return (
    <div className="py-2 text-center">
      <div className="mb-2 flex justify-center">
        <Avatar className="size-16 border-2 border-brand/10">
          {image && (
            <AvatarImage
              src={image}
              alt={profile ? `${profile.fullName} 프로필 사진` : ""}
              referrerPolicy="no-referrer"
            />
          )}
          {/* 사진이 없는 회원은 이름 첫 글자 */}
          <AvatarFallback className="bg-brand/10 pt-1 paperlogy-black text-3xl text-brand">
            {profile?.fullName.charAt(0)}
          </AvatarFallback>
        </Avatar>
      </div>
      <p className="mb-1 truncate paperlogy-medium text-lg text-foreground">
        {profile ? `${profile.fullName}님, 환영합니다!` : "환영합니다!"}
      </p>
      <p className="truncate nanum-regular text-sm text-muted-foreground">
        {profile?.visitCount
          ? `${profile.visitCount.toLocaleString("ko-KR")}번째 방문을 환영합니다.`
          : `${APP_NAME}의 다양한 대회 정보를 확인해보세요.`}
      </p>
    </div>
  );
}

/** 로그인한 회원(또는 관리자)에게만 보여주는 메뉴 */
export function MemberOnly({
  only,
  children,
}: {
  only: "member" | "admin";
  children: React.ReactNode;
}) {
  const { profile } = useAuth();
  return (only === "admin" ? profile?.isAdmin : profile) ? children : null;
}
