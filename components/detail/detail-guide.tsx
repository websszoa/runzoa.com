import { ClipboardList } from "lucide-react";

// 대회 상세 — 참가 안내 (데이터의 details, 없으면 info.memo)
// 참가 자격, 제한시간, 필수 장비, 기부 안내 등 대회마다 다른 정보라서
// "○○ 마라톤 제한시간" 같은 구체적인 검색어에 도움이 돼요.
// 주의사항과 같은 디자인이고, 둘 다 없는 대회는 보여주지 않아요.

/** 문장 단위로 나눠서 항목 목록으로 보여줘요. ("…합니다. …입니다." → 2개) */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 참가 안내 항목: details가 있으면 그대로, 없으면 memo를 문장 단위로 */
export function getGuideItems(
  details: string[] | null | undefined,
  memo: string | null | undefined,
): string[] {
  const items = (details ?? []).map((s) => s.trim()).filter(Boolean);
  if (items.length > 0) return items;
  return memo ? splitSentences(memo) : [];
}

export function DetailGuide({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="detail-guide-title"
      className="overflow-hidden rounded-2xl border bg-card"
    >
      <div className="flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6">
        <ClipboardList className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <h2 id="detail-guide-title" className="paperlogy-semibold text-lg">
          참가 안내
        </h2>
      </div>

      <div className="p-4 md:p-6">
        <ul className="space-y-1 nanum-regular text-sm text-muted-foreground">
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className="flex gap-2">
              <span className="mt-0.5 shrink-0 text-brand" aria-hidden="true">
                •
              </span>
              <span className="break-keep leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
