import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// 접수 상태별 배지 색 (사이트 전체에서 같은 상태는 같은 색)
// 데이터 파일을 불러오지 않아서 브라우저 컴포넌트에서도 써도 돼요.
const BADGE_COLORS: Record<string, string> = {
  접수중: "bg-brand text-brand-foreground",
  접수예정: "bg-blue-500 text-white", // runzoa.com과 동일
  추가접수예정: "bg-blue-500 text-white", // 메인 접수예정 섹션의 "추가 접수 예정" 표
  접수미정: "bg-emerald-600 text-white", // runzoa.com과 동일
  접수마감: "bg-gray-400 text-white", // runzoa.com과 동일
  대회취소: "bg-muted text-muted-foreground",
  대회예정: "bg-indigo-900 text-white", // 메인 대회예정 섹션 (개최일 미확정)
  "오늘 개최": "bg-violet-500 text-white", // 메인 "오늘 열리는 대회" 섹션
};

/**
 * 목록 카드에 보여줄 상태 글자: 대회취소 > 추가접수(중)·추가접수예정 > 접수 상태
 * (필터는 그대로 status로 걸러요. 추가접수예정도 "접수예정" 필터에 나와요)
 */
export function getStatusLabel(item: {
  cancelled?: boolean;
  status?: string;
  additional?: boolean;
}): string | undefined {
  if (item.cancelled) return "대회취소";
  if (item.additional && item.status === "접수중") return "추가접수";
  if (item.additional && item.status === "접수예정") return "추가접수예정";
  return item.status;
}

/** 표에 없는 글자("12월" 등)는 브랜드 색 */
export function getBadgeColor(label: string): string {
  return BADGE_COLORS[label] ?? "bg-brand text-brand-foreground";
}

export function StatusBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <Badge className={cn("shrink-0 nanum-bold", getBadgeColor(label), className)}>
      {label}
    </Badge>
  );
}
