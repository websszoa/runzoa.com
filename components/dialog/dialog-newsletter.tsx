"use client";

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Heart, MailCheck, Send, Sparkles } from "lucide-react";
import { Controller, type DefaultValues, useForm } from "react-hook-form";

import { subscribeNewsletter } from "@/components/newsletter/actions";
import { DIALOG_BRAND_BUTTON, DIALOG_BUTTON, DialogError, DialogLayout } from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { hasLoginCookie } from "@/lib/auth/login-cookie";
import { APP_NAME } from "@/lib/constants";
import {
  NEWSLETTER_AGES,
  NEWSLETTER_CHANNELS,
  type NewsletterSource,
  newsletterSchema,
  type NewsletterValues,
} from "@/lib/newsletter";
import { cn } from "@/lib/utils";

// 뉴스레터 구독 창: 1단계 정보 입력 → 2단계 동의 → 완료 (여는 버튼: components/newsletter/newsletter-button.tsx)
// (완료 애니메이션은 app/globals.css의 contact-success-*)

const DEFAULT_VALUES: DefaultValues<NewsletterValues> = { email: "", preference: "" };

// 1단계에서 먼저 확인하는 항목 (나머지 동의 항목은 2단계)
const INFO_FIELDS = ["email", "age", "channel", "preference"] as const;

// 동의 항목 (정보통신망법: 누가, 무엇을, 어떤 방법으로 보내는지 알리고 "광고성 정보"라고 써야 해요)
const CONSENTS = [
  {
    name: "privacyConsent",
    label: "개인정보 수집·이용 동의",
    description: `목적: 뉴스레터 발송과 소식 구성
항목: 이메일, 나이대, 알게 된 경로, 받고 싶은 정보(선택)
보유 기간: 구독 취소 후 1년까지`,
  },
  {
    name: "adsConsent",
    label: "광고성 정보 수신동의 (이메일)",
    description: `${APP_NAME}가 대회 일정, 접수 소식, 이벤트 등 광고성 정보를 이메일로 보내드려요. 언제든지 수신을 거부할 수 있어요.`,
  },
] as const;

/** 로그인한 회원이면 이메일을 미리 채워줘요. */
async function getLoginEmail(): Promise<string | undefined> {
  if (!hasLoginCookie()) return undefined;
  const { createClient } = await import("@/lib/supabase/client");
  const { data } = await createClient().auth.getSession();
  return data.session?.user.email;
}

export function NewsletterDialog({
  source,
  open,
  onOpenChange,
  onSubscribed,
}: {
  source: NewsletterSource;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubscribed?: () => void; // 구독을 마치고 창을 닫을 때
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);
  const stepRef = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false); // 버튼으로 단계를 옮겼는지
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    getLoginEmail()
      .then((email) => {
        if (email && !getValues("email")) setValue("email", email);
      })
      .catch(() => {}); // 못 가져오면 직접 입력하면 돼요.
  }, [getValues, setValue]);

  // 단계가 바뀌면 화면 낭독기와 키보드도 새 단계의 처음부터 시작해요.
  const changeStep = (next: 1 | 2) => {
    setSubmitError(null);
    setStep(next);
    moved.current = true;
  };
  useEffect(() => {
    if (moved.current) stepRef.current?.focus();
    moved.current = false;
  }, [step]);

  const handleNext = async () => {
    if (await trigger(INFO_FIELDS, { shouldFocus: true })) changeStep(2);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen && done) onSubscribed?.();
  };

  const onSubmit = async (values: NewsletterValues) => {
    setSubmitError(null);
    try {
      const result = await subscribeNewsletter(values, source);
      if (result.success) setDone(true);
      else setSubmitError(result.message);
    } catch {
      setSubmitError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogLayout
        compact={step === 2 && !done}
        title={done ? "구독 신청이 완료됐어요! 🌱" : "놓치기 아쉬운 러닝 소식 💌"}
        description={
          done
            ? "반가운 러닝 소식을 정성껏 모아 보내드릴게요."
            : step === 1
              ? "필요한 소식만 골라서 가볍게 보내드릴게요."
              : "아래 내용에 동의하면 구독이 완료돼요."
        }
      >
        {done ? (
          <NewsletterSuccess onClose={() => handleOpenChange(false)} />
        ) : (
          <form
            onSubmit={(event) => {
              if (step === 2) return handleSubmit(onSubmit)(event);
              event.preventDefault();
              void handleNext();
            }}
            noValidate
            className="space-y-4 nanum-regular"
          >
            <p
              ref={stepRef}
              tabIndex={-1}
              className="flex items-center gap-3 text-xs text-muted-foreground outline-none"
            >
              <span className="shrink-0">
                <strong className="nanum-bold text-brand">{step}</strong> / 2 단계
              </span>
              <span className="grid flex-1 grid-cols-2 gap-1" aria-hidden="true">
                <span className="h-1 rounded-full bg-brand" />
                <span className={cn("h-1 rounded-full", step === 2 ? "bg-brand" : "bg-brand/15")} />
              </span>
            </p>

            {step === 1 ? (
              <>
                <Field data-invalid={Boolean(errors.email)} className="gap-2">
                  <FieldLabel htmlFor="newsletter-email" className="nanum-bold">
                    이메일 <Required />
                  </FieldLabel>
                  <Input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    aria-required="true"
                    aria-invalid={Boolean(errors.email)}
                    placeholder="runner@example.com"
                    className="h-11"
                    {...register("email")}
                  />
                  <FieldError errors={[errors.email]} />
                </Field>

                <div className="grid grid-cols-2 items-start gap-3 sm:gap-4">
                  {(
                    [
                      { name: "age", label: "나이대", options: NEWSLETTER_AGES },
                      { name: "channel", label: "알게 된 경로", options: NEWSLETTER_CHANNELS },
                    ] as const
                  ).map(({ name, label, options }) => (
                    <Controller
                      key={name}
                      name={name}
                      control={control}
                      render={({ field }) => (
                        <Field data-invalid={Boolean(errors[name])} className="gap-2">
                          <FieldLabel htmlFor={`newsletter-${name}`} className="nanum-bold">
                            {label} <Required />
                          </FieldLabel>
                          <Select value={field.value ?? null} onValueChange={field.onChange}>
                            <SelectTrigger
                              id={`newsletter-${name}`}
                              ref={field.ref}
                              aria-required="true"
                              aria-invalid={Boolean(errors[name])}
                              className="w-full data-[size=default]:h-11"
                            >
                              <SelectValue placeholder="선택해 주세요" />
                            </SelectTrigger>
                            <SelectContent alignItemWithTrigger={false}>
                              {options.map((option) => (
                                <SelectItem key={option} value={option} className="nanum-regular">
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FieldError errors={[errors[name]]} className="break-keep" />
                        </Field>
                      )}
                    />
                  ))}
                </div>

                <Field data-invalid={Boolean(errors.preference)} className="gap-2">
                  <FieldLabel htmlFor="newsletter-preference" className="nanum-bold">
                    가장 받고 싶은 정보{" "}
                    <span className="nanum-regular text-muted-foreground">(선택)</span>
                  </FieldLabel>
                  <Input
                    id="newsletter-preference"
                    maxLength={500}
                    aria-invalid={Boolean(errors.preference)}
                    placeholder="예: 서울 지역 하프마라톤 접수 소식"
                    className="h-11"
                    {...register("preference")}
                  />
                  <FieldError errors={[errors.preference]} />
                </Field>

                <Button type="submit" className={DIALOG_BRAND_BUTTON}>
                  다음
                  <ArrowRight aria-hidden="true" />
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  {CONSENTS.map(({ name, label, description }) => (
                    <Controller
                      key={name}
                      name={name}
                      control={control}
                      render={({ field }) => (
                        <Field data-invalid={Boolean(errors[name])} className="gap-2">
                          <div className="flex items-start gap-2.5 rounded-lg bg-brand/5 p-3">
                            <Checkbox
                              id={`newsletter-${name}`}
                              ref={field.ref}
                              checked={field.value === true}
                              onCheckedChange={field.onChange}
                              aria-required="true"
                              aria-invalid={Boolean(errors[name])}
                              aria-describedby={`newsletter-${name}-description`}
                              className="mt-0.5 data-checked:border-brand data-checked:bg-brand data-checked:text-brand-foreground"
                            />
                            <div className="min-w-0 flex-1 break-keep">
                              <FieldLabel
                                htmlFor={`newsletter-${name}`}
                                className="block cursor-pointer nanum-bold text-sm leading-5 text-foreground"
                              >
                                <span className="text-brand">(필수)</span> {label}
                              </FieldLabel>
                              <p
                                id={`newsletter-${name}-description`}
                                className="mt-1.5 whitespace-pre-line text-xs leading-5 text-muted-foreground"
                              >
                                {description}
                              </p>
                            </div>
                          </div>
                          <FieldError errors={[errors[name]]} className="break-keep" />
                        </Field>
                      )}
                    />
                  ))}
                  <p className="text-center text-balance break-keep text-xs leading-5 text-muted-foreground">
                    동의하지 않을 수 있지만, 뉴스레터는 구독할 수 없어요. 자세한 내용은{" "}
                    <a
                      href="/privacy#items"
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand underline underline-offset-4"
                    >
                      개인정보처리방침
                    </a>
                    에서 볼 수 있어요.
                  </p>
                </div>

                {submitError && (
                  <DialogError>{submitError}</DialogError>
                )}

                <div className="grid grid-cols-[1fr_2fr] gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    className={DIALOG_BUTTON}
                    disabled={isSubmitting}
                    onClick={() => changeStep(1)}
                  >
                    이전
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className={DIALOG_BRAND_BUTTON}>
                    {isSubmitting ? "신청 중..." : "뉴스레터 구독하기"}
                    <Send aria-hidden="true" />
                  </Button>
                </div>
              </>
            )}
          </form>
        )}
      </DialogLayout>
    </Dialog>
  );
}

function Required() {
  return (
    <span aria-hidden="true" className="text-brand">
      *
    </span>
  );
}

function NewsletterSuccess({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-5">
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-36 w-52 items-center justify-center overflow-hidden"
      >
        <span className="contact-success-cloud absolute bottom-5 left-5 h-7 w-16 rounded-full bg-sky-100" />
        <span className="contact-success-cloud contact-success-cloud--right absolute right-3 bottom-8 h-6 w-14 rounded-full bg-emerald-100" />
        <div className="contact-success-mail relative z-10 flex size-20 items-center justify-center rounded-[1.6rem] border border-emerald-200 bg-linear-to-br from-white to-emerald-50 shadow-[0_12px_30px_rgba(16,185,129,0.16)]">
          <MailCheck className="size-10 text-emerald-500" />
        </div>
        <Sparkles className="contact-success-spark absolute top-6 left-8 size-5 text-amber-400" />
        <Heart className="contact-success-spark contact-success-spark--two absolute top-4 right-8 size-4 fill-rose-300 text-rose-300" />
      </div>
      <Button
        type="button"
        onClick={onClose}
        className={DIALOG_BRAND_BUTTON}
      >
        확인
      </Button>
    </div>
  );
}
