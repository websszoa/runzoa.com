import { CheckCircle2, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ContactStatus } from "@/lib/contact";
import { cn } from "@/lib/utils";

// 문의 상태 표시 (마이페이지 · 관리자 페이지)

export function ContactStatusBadge({ status }: { status: ContactStatus }) {
  const Icon = status === "처리완료" ? CheckCircle2 : Clock3;
  return (
    <Badge
      variant="outline"
      className={cn(
        "nanum-regular",
        status === "처리완료" &&
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        status === "처리중" &&
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        status === "대기중" && "bg-muted text-muted-foreground",
      )}
    >
      <Icon aria-hidden="true" />
      {status}
    </Badge>
  );
}
