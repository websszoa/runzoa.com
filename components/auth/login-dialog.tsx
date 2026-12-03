"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getSafeNext } from "@/lib/auth/redirect";
import { APP_ENG_NAME, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 로그인 창 (구글 · 카카오 · 네이버)
// 구글·카카오는 Supabase로, 네이버는 /auth/naver/start로 로그인해요.

type Provider = "google" | "kakao" | "naver";

const PROVIDERS: {
  id: Provider;
  label: string;
  className: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "google",
    label: "구글",
    className: "bg-gray-100 text-gray-600 hover:bg-gray-200",
    icon: <Image src="/svg/google.svg" alt="" width={20} height={20} unoptimized />,
  },
  {
    id: "kakao",
    label: "카카오",
    className: "bg-[#FEE500] text-black/70 hover:bg-[#FEE500]/80",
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

async function startLogin(provider: Provider) {
  const { origin, pathname, search } = window.location;
  const next = getSafeNext(`${pathname}${search}`, origin);

  if (provider === "naver") {
    // 페이지가 아니라 서버 주소(Route Handler)라서 router.push 대신 직접 이동해요.
    const startUrl = new URL("/auth/naver/start", origin);
    startUrl.searchParams.set("next", next);
    window.location.assign(startUrl);
    return;
  }

  const { createClient } = await import("@/lib/supabase/client");
  const redirectTo = new URL(`/auth/callback/${provider}`, origin);
  redirectTo.searchParams.set("next", next);

  const { error } = await createClient().auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: redirectTo.toString(),
      ...(provider === "google"
        ? { scopes: "openid email profile", queryParams: { prompt: "consent select_account" } }
        : {
            scopes: "profile_nickname profile_image account_email",
            // 이전에 로그인한 기록이 있어도 카카오 로그인 화면을 항상 보여줘요.
            queryParams: { prompt: "login" },
          }),
    },
  });
  if (error) throw error;
}

export function LoginDialog({
  size = "xs",
  className,
}: {
  size?: "xs" | "lg";
  className?: string;
}) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  // 로그인 화면에서 "뒤로 가기"로 돌아오면 버튼을 다시 누를 수 있게 해요.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(null);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleLogin = async (provider: Provider, label: string) => {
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
      <DialogTrigger
        render={
          <Button
            type="button"
            size={size}
            className={cn(
              "rounded-full bg-brand px-2.5 nanum-regular text-brand-foreground hover:bg-brand/90",
              className,
            )}
          />
        }
      >
        로그인
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center">
          <p className="paperlogy-black text-2xl uppercase leading-none text-brand">
            {APP_ENG_NAME}
          </p>
          <DialogTitle className="mt-3 paperlogy-semibold text-xl">
            {APP_NAME}에 오신 걸 환영합니다.
          </DialogTitle>
          <DialogDescription className="break-keep nanum-regular text-sm leading-6">
            로그인을 하시면{" "}
            <a href="/privacy" target="_blank" rel="noreferrer">
              개인정보처리방침
            </a>{" "}
            및{" "}
            <a href="/terms" target="_blank" rel="noreferrer">
              이용약관
            </a>
            에 <br className="hidden sm:block" />
            동의한 것으로 간주됩니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {PROVIDERS.map(({ id, label, className, icon }) => (
            <Button
              key={id}
              type="button"
              size="lg"
              disabled={pending !== null}
              onClick={() => handleLogin(id, label)}
              className={cn("h-11 w-full gap-2 nanum-bold", className)}
            >
              {icon}
              {pending === id ? `${label}로 이동 중...` : `${label} 로그인`}
            </Button>
          ))}
          {failed && (
            <p role="alert" className="pt-1 text-center nanum-regular text-sm text-destructive">
              {failed}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
