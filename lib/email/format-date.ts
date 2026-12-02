/** 메일에 넣는 한국 시간: "2026년 12월 3일 오전 10:20:30" */
export function formatKoreanDateTime(date = new Date()): string {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "Asia/Seoul",
  }).format(date);
}
