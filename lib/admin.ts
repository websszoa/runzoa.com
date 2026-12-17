import type { ContactStatus } from "@/lib/contact";
import type { RegistrationStatus } from "@/lib/marathons";

// 관리자 페이지에 보여줄 데이터 모양 (app/admin/data → components/admin)

export const ADMIN_PAGE_SIZE = 20; // 목록 한 페이지에 보여줄 개수

export type AdminContact = {
  id: string;
  name: string;
  email: string;
  type: string;
  title: string;
  relatedUrl: string | null;
  content: string;
  status: ContactStatus;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

export type AdminMember = {
  id: string;
  fullName: string;
  email: string | null;
  avatarUrl: string | null;
  provider: string;
  isAdmin: boolean;
  isDeleted: boolean;
  visitCount: number;
  createdAt: string;
};

export type AdminSubscriber = {
  id: string;
  email: string;
  age: string | null;
  channel: string | null;
  preference: string | null;
  source: string;
  agreeAds: boolean;
  status: "구독중" | "구독취소";
  createdAt: string;
  cancelledAt: string | null;
};

export type AdminMarathon = {
  slug: string;
  name: string;
  type: string | null;
  date: string;
  place: string;
  status: RegistrationStatus;
};

/** 토스 미니앱 접수 알림 (대회별) */
export type AdminAlert = {
  slug: string;
  name: string;
  status: RegistrationStatus | null; // 대회 데이터에서 빠졌으면 null
  openDate: string | null;
  subscribers: number;
  tomorrowSent: number;
  todaySent: number;
};

// 목록별 필터. 첫 번째가 기본값이에요.
export const ADMIN_FILTERS = {
  contacts: ["전체", "대기중", "처리중", "처리완료"],
  members: ["전체", "활동", "탈퇴"],
  newsletter: ["전체", "구독중", "구독취소"],
  marathons: ["예정 대회", "접수중", "접수예정", "접수미정", "지난 대회"],
  alerts: ["전체", "발송 전", "발송함"],
} as const;

export type AdminListName = keyof typeof ADMIN_FILTERS;

export type AdminListItems = {
  contacts: AdminContact;
  members: AdminMember;
  newsletter: AdminSubscriber;
  marathons: AdminMarathon;
  alerts: AdminAlert;
};

export type AdminListData<K extends AdminListName = AdminListName> = {
  items: AdminListItems[K][];
  total: number; // 검색·필터를 적용한 전체 개수
};

/** 대시보드와 왼쪽 목록 (/admin/data) */
export type AdminData = {
  fullName: string;
  avatarUrl: string | null;
  email: string | null;
  provider: string;
  // 필터 이름별 개수: counts.contacts["대기중"]
  counts: { [K in AdminListName]: Record<(typeof ADMIN_FILTERS)[K][number], number> };
  // 토스 알림 신청자 수 · 신청 건수 · 누적 발송 수 (발송 통계 테이블이 없으면 sent는 null)
  alertTotals: { people: number; requests: number; sent: number | null };
  newMembersThisMonth: number;
  providers: { label: string; count: number }[];
  waitingContacts: AdminContact[]; // 아직 처리하지 않은 문의 (오래된 순)
  recentMembers: AdminMember[];
  recentSubscribers: AdminSubscriber[];
};
