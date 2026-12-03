// 마이페이지·관리자 페이지의 오른쪽 내용 상자 (문의하기 폼과 같은 모양)

export function MemberPanel({
  id,
  title,
  description,
  action,
  children,
}: {
  id: string; // 이전 화면이 뒤에 남아 있어도 겹치지 않게 페이지마다 다르게 써요
  title: string;
  description: string;
  action?: React.ReactNode; // 제목 오른쪽 버튼
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`member-${id}-title`}
      className="min-w-0 rounded-2xl border bg-background p-5 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id={`member-${id}-title`}
            className="paperlogy-semibold text-2xl tracking-tight sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function formatKoreanDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}
