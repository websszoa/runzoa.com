// 대회 상세 — 대회예정(공식 발표 전) 안내 메시지 (제목 영역 바로 아래, shadcn Alert)

import { CalendarClock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function DetailPlannedNotice({ date }: { date: string }) {
  const [year, mon] = date.split("-").map(Number); // 예상 개최일 "2027-04-11"

  return (
    <Alert role="note" aria-label="대회예정 안내">
      <CalendarClock aria-hidden="true" />
      {/* 작년 대회 정보로 채워 두었다는 안내 (예상 개최 연도 - 1) */}
      <AlertTitle className="break-keep pb-1">
        현재 정보는 {year - 1}년 대회 기준이에요.
      </AlertTitle>
      <AlertDescription className="break-keep text-[13px]">
        {year}년 {mon}월 개최가 예상되며, 정확한 일정은 공식 발표 전이에요.
        지금까지 공개된 정보로 정리했고, 일정이 발표되면 런조아가 바로
        업데이트할게요.
      </AlertDescription>
    </Alert>
  );
}
