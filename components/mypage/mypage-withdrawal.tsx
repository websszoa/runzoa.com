"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { withdrawAccount } from "@/app/mypage/actions";
import { MemberPanel } from "@/components/member/member-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WITHDRAWAL_TEXT } from "@/lib/mypage";

// 회원 탈퇴 (/mypage/withdrawal): "회원 탈퇴"를 직접 입력해야 버튼을 누를 수 있어요.

const NOTES = [
  "탈퇴하면 모든 기기에서 바로 로그아웃돼요.",
  "탈퇴한 계정으로는 다시 로그인할 수 없어요.",
  "뉴스레터는 자동으로 취소되지 않아요. 받고 싶지 않다면 먼저 구독을 취소해 주세요.",
];

export function MyPageWithdrawal() {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const canWithdraw = confirmation.trim() === WITHDRAWAL_TEXT && !isPending;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canWithdraw) return;

    setError(null);
    startTransition(async () => {
      try {
        const result = await withdrawAccount(confirmation);
        if (!result.success) {
          setError(result.message);
          return;
        }
      } catch {
        setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }

      // 서버에서 이미 로그아웃됐고, 헤더 같은 화면의 로그인 상태도 지워요.
      toast.success("회원 탈퇴가 완료되었습니다. 그동안 이용해 주셔서 감사합니다.");
      router.replace("/");
      const { createClient } = await import("@/lib/supabase/client");
      await createClient().auth.signOut({ scope: "local" });
    });
  };

  return (
    <MemberPanel
      id="withdrawal"
      title="회원 탈퇴"
      description="탈퇴하기 전에 아래 내용을 꼭 확인해 주세요."
    >
      <ul className="mt-7 space-y-3">
        {NOTES.map((note) => (
          <li
            key={note}
            className="flex gap-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground"
          >
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand">
              <Check aria-hidden="true" className="size-3 text-brand-foreground" />
            </span>
            {note}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="mt-7 border-t pt-6">
        <Label htmlFor="withdrawal-confirmation" className="block nanum-regular text-sm leading-6">
          계속하려면 <strong className="nanum-bold text-brand">{WITHDRAWAL_TEXT}</strong>를 입력해
          주세요.
        </Label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input
            id="withdrawal-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder={WITHDRAWAL_TEXT}
            autoComplete="off"
            disabled={isPending}
            aria-invalid={Boolean(error)}
            className="h-11 rounded-lg px-3 nanum-regular sm:max-w-xs"
          />
          <Button
            type="submit"
            variant="destructive"
            disabled={!canWithdraw}
            className="h-11 px-5 nanum-bold"
          >
            {isPending ? "처리 중..." : "탈퇴하기"}
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-3 nanum-regular text-sm text-destructive">
            {error}
          </p>
        )}
      </form>
    </MemberPanel>
  );
}
