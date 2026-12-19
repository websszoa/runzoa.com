import type { LucideIcon } from "lucide-react";
import {
  AlarmClock,
  AtSign,
  Calendar1,
  CalendarCheck2,
  CalendarChevronsRight,
  CalendarClock,
  CalendarDays,
  CalendarHeart,
  CalendarPlus,
  CalendarRange,
  CalendarSearch,
  CalendarX2,
  ClipboardCheck,
  ClipboardList,
  ClipboardPen,
  ClipboardPenLine,
  ClipboardPlus,
  ClipboardType,
  Flame,
  House,
  Link2,
  LocateFixed,
  Mail,
  Megaphone,
  MessageCircle,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
} from "lucide-react";

import {
  APP_INSTAGRAM_URL,
  APP_THREADS_URL,
  APP_TOSS_URL,
} from "@/lib/constants";

// 없는 페이지로 링크하면 검색엔진이 404를 수집해요.

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  textClass?: string; // 글자 색 (접수 상태 배지 색과 같게)
  only?: "member" | "admin"; // 로그인한 회원 또는 관리자에게만 보여요
};

// 상단 헤더(데스크톱) 메뉴
export const SERVICE_MENU: NavItem[] = [
  { label: "대회일정", href: "/marathon", icon: CalendarDays },
  {
    label: "접수중",
    href: "/marathon/open",
    icon: Flame,
    textClass: "text-brand",
  },
  {
    label: "접수예정",
    href: "/marathon/upcoming",
    icon: AlarmClock,
    textClass: "text-blue-500",
  },
  {
    label: "접수미정",
    href: "/marathon/tba",
    icon: CalendarClock,
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
];

// 상단·하단 메뉴 숫자 원 색 (접수 상태 배지 색과 같아요: components/marathon/marathon-status-badge.tsx)
// 숫자는 lib/menu-counts.ts에서 계산해요.
export const MENU_COUNT_CLASS: Record<string, string> = {
  "/marathon/open": "bg-brand text-brand-foreground",
  "/marathon/upcoming": "bg-blue-500 text-white",
  "/marathon/tba": "bg-emerald-600 text-white",
};

// 모바일 하단 메뉴 (홈 · 접수중 · 접수예정 · 접수미정)
export const BOTTOM_MENU: NavItem[] = [
  { label: "홈", href: "/", icon: House },
  ...SERVICE_MENU.filter((item) => item.href !== "/marathon"),
];

// 사이드 시트 메뉴 한 줄의 모양 (링크와 로그인 · 로그아웃 버튼이 같이 써요)
export const SHEET_ROW_CLASS =
  "mx-2 flex items-center justify-between gap-3 rounded-md px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-brand/10 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// 사이드 시트(모바일 포함) 메뉴: 그룹 사이에 구분선이 들어가요
export const SHEET_NAVIGATION: NavItem[][] = [
  SERVICE_MENU,
  [
    { label: "공지사항", href: "/notice", icon: Megaphone },
    { label: "문의하기", href: "/contact", icon: Mail },
    { label: "개인정보처리방침", href: "/privacy", icon: ShieldCheck },
  ],
  // 이 그룹 맨 아래에 로그인 · 로그아웃이 붙어요. (components/auth/header-account.tsx)
  [
    { label: "마이페이지", href: "/mypage", icon: UserRound, only: "member" },
    { label: "관리자 페이지", href: "/admin", icon: Settings, only: "admin" },
  ],
];

// ==========================================================
// 푸터 메뉴
// "월별 일정" 그룹은 데이터로 자동 생성해요. (components/page/page-footer.tsx)
// https://로 시작하는 주소는 새 창으로 열려요.
// ==========================================================
export type FooterLink = {
  label: string;
  href: string;
  icon: LucideIcon;
  count?: number; // 이름 옆 숫자 (월별 일정: 그달 개최 대회 수)
};
export type FooterGroup = {
  title: string; // 화면에 보이는 영문 제목
  label: string; // 화면 낭독기용 한글 이름
  links: FooterLink[];
};

// 월별 일정(Monthly) 다음에 이 순서로 보여요.
export const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: "Explore",
    label: "대회 찾기",
    links: [
      { label: "대회일정", href: "/marathon", icon: CalendarSearch },
      { label: "접수중", href: "/marathon/open", icon: CalendarCheck2 },
      {
        label: "접수예정",
        href: "/marathon/upcoming",
        icon: CalendarChevronsRight,
      },
      { label: "접수미정", href: "/marathon/tba", icon: CalendarClock },
      { label: "접수마감", href: "/marathon/closed", icon: CalendarX2 },
    ],
  },
  {
    title: "Support",
    label: "고객지원",
    links: [
      { label: "등록문의", href: "/contact", icon: ClipboardPlus },
      {
        label: "문의사항",
        href: "/contact/inquiry",
        icon: ClipboardCheck,
      },
      // 불편신고(/contact/complaint)는 페이지는 그대로 두고 푸터 링크만 뺐어요
      { label: "수정요청", href: "/contact/correction", icon: ClipboardType },
      { label: "광고문의", href: "/advertise", icon: Megaphone },
      { label: "좌표변환", href: "/geocoder", icon: LocateFixed },
    ],
  },
  {
    title: "Policy",
    label: "정책",
    links: [
      { label: "소개", href: "/about", icon: ClipboardPen },
      { label: "공지사항", href: "/notice", icon: ClipboardPenLine },
      { label: "이용약관", href: "/terms", icon: ClipboardList },
      { label: "운영정책", href: "/policy", icon: ClipboardList },
      { label: "개인정보", href: "/privacy", icon: ClipboardCheck },
    ],
  },
  {
    title: "Subscribe",
    label: "소식 받기",
    links: [
      { label: "뉴스레터", href: "/newsletter", icon: CalendarRange },
      { label: "네이버 캘린더", href: "/calendar/naver", icon: CalendarHeart },
      { label: "카카오 캘린더", href: "/calendar/kakao", icon: CalendarPlus },
      { label: "토스 미니앱", href: "/toss", icon: Calendar1 },
    ],
  },
  {
    title: "Social",
    label: "소셜 미디어",
    links: [
      { label: "인스타그램", href: APP_INSTAGRAM_URL, icon: AtSign },
      { label: "쓰레드", href: APP_THREADS_URL, icon: MessageCircle },
      { label: "토스", href: APP_TOSS_URL, icon: Smartphone },
      { label: "링크", href: "/link", icon: Link2 }, // SNS 프로필용 링크 모음
    ],
  },
];
