"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { DialogError, DialogLayout } from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import { type LoginProvider, startLogin } from "@/lib/auth/start-login";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

// 로그인 창 (구글 · 카카오 · 네이버)
// 로그인을 시작하는 코드는 lib/auth/start-login.ts에 있어요.

const PROVIDERS: {
  id: LoginProvider;
  label: string;
  className: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "google",
    label: "구글",
    className:
      "border-border bg-background text-foreground hover:border-brand/30 hover:bg-brand/5",
    icon: (
      <Image src="/svg/google.svg" alt="" width={20} height={20} unoptimized />
    ),
  },
  {
    id: "kakao",
    label: "카카오",
    className: "bg-[#FEE500] text-[#191919] hover:bg-[#F5DC00]",
    icon: (
      <svg viewBox="0 0 21 21" className="size-5.5" aria-hidden="true">
        <path
          fill="#3C1E1E"
          d="M10.5 3.217c4.514 0 8 2.708 8 6.004 0 3.758-4.045 6.184-8 5.892-1.321-.093-1.707-.17-2.101-.23-1.425.814-2.728 2.344-3.232 2.334-.325-.19.811-2.896.533-3.114-.347-.244-3.157-1.329-3.2-4.958 0-3.199 3.486-5.928 8-5.928Z"
        />
      </svg>
    ),
  },
  {
    id: "naver",
    label: "네이버",
    className: "bg-[#03c75a] text-white hover:bg-[#02b351]",
    icon: (
      <Image
        src="/svg/naver.svg"
        alt=""
        width={14}
        height={14}
        unoptimized
        className="brightness-0 invert"
      />
    ),
  },
];

const TERMS_LINK = "underline underline-offset-3 hover:text-brand";

export function LoginDialog({
  trigger,
  children = "로그인",
}: {
  trigger: React.ReactElement; // 창을 여는 버튼
  children?: React.ReactNode; // 버튼 내용
}) {
  const [pending, setPending] = useState<LoginProvider | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  // 로그인 화면에서 "뒤로 가기"로 돌아오면 버튼을 다시 누를 수 있게 해요.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(null);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleLogin = async (provider: LoginProvider, label: string) => {
    setPending(provider);
    setFailed(null);
    try {
      await startLogin(provider);
    } catch (error) {
      console.error("로그인 시작 실패:", error);
      setFailed(`${label} 로그인을 시작하지 못했습니다. 다시 시도해 주세요.`);
      setPending(null);
    }
  };

  return (
    <Dialog>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>

      <DialogLayout
        title={`${APP_NAME}에 오신 걸 환영해요!`}
        description="로그인을 하고 마라톤 대회 소식을 만나보세요."
        className="space-y-1.5"
      >
        {PROVIDERS.map(({ id, label, className, icon }) => (
          <Button
            key={id}
            type="button"
            disabled={pending !== null}
            onClick={() => handleLogin(id, label)}
            className={cn(
              "h-12 w-full gap-3 rounded px-5 nanum-regular",
              className,
            )}
          >
            {/* 아이콘 크기가 달라도 글씨 위치가 같게 칸을 맞춰요 */}
            <span className="flex size-5 items-center justify-center">
              {pending === id ? (
                <LoaderCircle
                  className="size-5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                icon
              )}
            </span>
            {pending === id ? `${label}로 이동 중...` : `${label}로 계속하기`}
          </Button>
        ))}

        {failed && (
          <DialogError>{failed}</DialogError>
        )}

        <p className="pt-3 text-center text-balance break-keep nanum-regular text-xs leading-5 text-muted-foreground">
          계속 진행하면 {APP_NAME}의{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noreferrer"
            className={TERMS_LINK}
          >
            이용약관
          </a>
          과{" "}
          <a
            href="/privacy"
            target="_blank"
            rel="noreferrer"
            className={TERMS_LINK}
          >
            개인정보처리방침
          </a>
          에 동의하게 됩니다.
        </p>
      </DialogLayout>
    </Dialog>
  );
}
