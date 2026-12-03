// 마이페이지에 보여줄 데이터 모양 (app/mypage/data/route.ts → components/mypage)

import type { ContactStatus } from "@/lib/contact";

export const MAX_CONTACTS = 50; // 문의 내역에 보여줄 최대 개수

export type MyContact = {
  id: string;
  type: string;
  title: string;
  content: string;
  status: ContactStatus;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

export type MyPageData = {
  fullName: string;
  avatarUrl: string | null;
  email: string | null;
  provider: string;
  isAdmin: boolean;
  visitCount: number;
  memberSince: string;
  newsletter: "구독중" | "구독취소" | "미구독" | "확인 불가";
  contactCount: number;
  contacts: MyContact[]; // 최신순, 최대 MAX_CONTACTS건
};

export const WITHDRAWAL_TEXT = "회원 탈퇴"; // 탈퇴할 때 직접 입력하는 확인 문구
