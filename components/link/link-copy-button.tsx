"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";

// 링크 모음 — 페이지 주소 복사
export function LinkCopyButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("링크를 복사했어요!");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("링크 복사에 실패했어요. 다시 시도해 주세요.");
    }
  };

  return (
    <button type="button" onClick={copy} aria-label="페이지 링크 복사" className={className}>
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Share2 className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}
