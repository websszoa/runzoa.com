import { APP_ENG_NAME, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 구독 취소 처리 결과 (마이페이지 팝업 · 메일 링크 페이지)
// 정보통신망법에 따라 보낸 곳, 수신거부 사실, 요청한 날짜, 처리 결과를 모두 알려줘야 해요.
// 날짜를 "오늘"처럼 쓰거나 광고 문구를 넣으면 안 돼요.

export function UnsubscribeResult({
  cancelledAt,
  className,
}: {
  cancelledAt: string;
  className?: string;
}) {
  const date = new Date(cancelledAt);
  const format = (locale: string) =>
    new Intl.DateTimeFormat(locale, { timeZone: "Asia/Seoul", dateStyle: "long" }).format(date);

  return (
    <div
      className={cn(
        "break-keep rounded-lg bg-brand/5 p-4 text-center nanum-regular text-sm leading-6",
        className,
      )}
    >
      <p>
        {APP_NAME} 광고성 정보(뉴스레터) 수신거부가{" "}
        <strong className="nanum-bold">{format("ko-KR")}</strong> 정상적으로 처리되었습니다.
      </p>
      <p lang="en" className="mt-1 text-xs leading-5 text-muted-foreground">
        You have been unsubscribed from {APP_ENG_NAME} on {format("en-US")}.
      </p>
    </div>
  );
}
