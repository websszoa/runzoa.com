// 섹션·목록 색 톤 (메인 섹션과 대회 한 줄이 같이 사용)
// Tailwind는 클래스 이름을 그대로 적어야 해서 톤마다 전부 적어둬요.
// 데이터 파일을 불러오지 않아서 브라우저 컴포넌트에서도 써도 돼요.

export type SectionTone = "brand" | "blue" | "violet" | "emerald" | "gray" | "indigo";

export const TONES = {
  brand: {
    section: "from-brand/5 via-brand/2",
    bar: "bg-brand/5",
    text: "text-brand",
    rowHover: "hover:bg-brand/3",
    titleHover: "group-hover:text-brand",
    arrow:
      "border-brand/20 text-brand group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground",
    promo: "bg-brand/5 hover:bg-brand/10",
  },
  blue: {
    section: "from-blue-500/5 via-blue-500/2",
    bar: "bg-blue-500/5",
    text: "text-blue-500",
    rowHover: "hover:bg-blue-500/3",
    titleHover: "group-hover:text-blue-500",
    arrow:
      "border-blue-500/20 text-blue-500 group-hover:border-blue-500 group-hover:bg-blue-500 group-hover:text-white",
    promo: "bg-blue-500/5 hover:bg-blue-500/10",
  },
  violet: {
    section: "from-violet-500/5 via-violet-500/2",
    bar: "bg-violet-500/5",
    text: "text-violet-500",
    rowHover: "hover:bg-violet-500/3",
    titleHover: "group-hover:text-violet-500",
    arrow:
      "border-violet-500/20 text-violet-500 group-hover:border-violet-500 group-hover:bg-violet-500 group-hover:text-white",
    promo: "bg-violet-500/5 hover:bg-violet-500/10",
  },
  emerald: {
    section: "from-emerald-600/5 via-emerald-600/2",
    bar: "bg-emerald-600/5",
    text: "text-emerald-600 dark:text-emerald-400",
    rowHover: "hover:bg-emerald-600/3",
    titleHover: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400",
    arrow:
      "border-emerald-600/20 text-emerald-600 group-hover:border-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:text-emerald-400",
    promo: "bg-emerald-600/5 hover:bg-emerald-600/10",
  },
  gray: {
    section: "from-gray-400/10 via-gray-400/5",
    bar: "bg-gray-400/10",
    text: "text-gray-500 dark:text-gray-400",
    rowHover: "hover:bg-gray-400/5",
    titleHover: "group-hover:text-gray-600 dark:group-hover:text-gray-300",
    arrow:
      "border-gray-400/30 text-gray-500 group-hover:border-gray-400 group-hover:bg-gray-400 group-hover:text-white dark:text-gray-400",
    promo: "bg-gray-400/10 hover:bg-gray-400/15",
  },
  // 메인 대회예정 섹션 (남색 — "대회예정" 배지와 같은 색)
  indigo: {
    section: "from-indigo-900/8 via-indigo-900/3",
    bar: "bg-indigo-900/5",
    text: "text-indigo-900 dark:text-indigo-300",
    rowHover: "hover:bg-indigo-900/3",
    titleHover: "group-hover:text-indigo-900 dark:group-hover:text-indigo-300",
    arrow:
      "border-indigo-900/20 text-indigo-900 group-hover:border-indigo-900 group-hover:bg-indigo-900 group-hover:text-white dark:text-indigo-300",
    promo: "bg-indigo-900/5 hover:bg-indigo-900/10",
  },
} satisfies Record<SectionTone, Record<string, string>>;
