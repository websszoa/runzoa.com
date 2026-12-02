"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { submitContact } from "@/app/contact/actions";
import { ContactSuccessDialog } from "@/components/contact/contact-success-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ContactItem } from "@/lib/contact";
import { contactFormSchema, type ContactFormValues } from "@/lib/contact-schema";

const labelClass = "nanum-bold";
const inputClass = "h-11 rounded-lg px-3 nanum-regular";

export function ContactForm({ item }: { item: ContactItem }) {
  // 탭을 옮겨도 이전 폼이 화면 뒤에 남아 있어서(Cache Components), id가 겹치지 않게 유형을 붙여요.
  const idPrefix = `contact-${item.type}`;
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      relatedUrl: "",
      content: "",
      privacyConsent: false,
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("idle");
    try {
      const { success } = await submitContact(values, item.label);
      if (success) reset();
      setStatus(success ? "success" : "error");
    } catch {
      // 인터넷 연결이 끊긴 경우 등. 입력한 내용은 그대로 남아 있어요.
      setStatus("error");
    }
  };

  return (
    <section
      aria-labelledby={`${idPrefix}-form-title`}
      className="min-w-0 rounded-2xl border bg-background p-5 sm:p-8"
    >
      <div className="border-b pb-6">
        <h2
          id={`${idPrefix}-form-title`}
          className="paperlogy-semibold text-2xl tracking-tight sm:text-3xl"
        >
          {item.formTitle}
        </h2>
        <p className="mt-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
          {item.formDescription}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor={`${idPrefix}-name`} className={labelClass}>
              이름 <Required />
            </FieldLabel>
            <Input
              id={`${idPrefix}-name`}
              autoComplete="name"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              className={inputClass}
              placeholder="이름을 입력하세요"
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor={`${idPrefix}-email`} className={labelClass}>
              이메일 <Required />
            </FieldLabel>
            <Input
              id={`${idPrefix}-email`}
              type="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              className={inputClass}
              placeholder="reply@example.com"
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.subject)}>
          <FieldLabel htmlFor={`${idPrefix}-subject`} className={labelClass}>
            제목 <Required />
          </FieldLabel>
          <Input
            id={`${idPrefix}-subject`}
            aria-required="true"
            aria-invalid={Boolean(errors.subject)}
            className={inputClass}
            placeholder={item.subjectPlaceholder}
            {...register("subject")}
          />
          <FieldError errors={[errors.subject]} />
        </Field>

        <Field data-invalid={Boolean(errors.relatedUrl)}>
          <FieldLabel htmlFor={`${idPrefix}-related-url`} className={labelClass}>
            관련 페이지 주소 <span className="nanum-regular text-muted-foreground">(선택)</span>
          </FieldLabel>
          <Input
            id={`${idPrefix}-related-url`}
            type="url"
            inputMode="url"
            aria-invalid={Boolean(errors.relatedUrl)}
            className={inputClass}
            placeholder="https://"
            {...register("relatedUrl")}
          />
          <FieldError errors={[errors.relatedUrl]} />
        </Field>

        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel htmlFor={`${idPrefix}-content`} className={labelClass}>
            {item.contentLabel} <Required />
          </FieldLabel>
          <Textarea
            id={`${idPrefix}-content`}
            rows={8}
            aria-required="true"
            aria-invalid={Boolean(errors.content)}
            className="min-h-48 resize-y rounded-lg px-3 py-3 nanum-regular leading-6"
            placeholder={item.contentPlaceholder}
            {...register("content")}
          />
          <FieldError errors={[errors.content]} />
        </Field>

        <div className="flex flex-col gap-5 border-t pt-6 sm:flex-row sm:items-start sm:justify-between">
          <Controller
            name="privacyConsent"
            control={control}
            render={({ field }) => (
              <Field data-invalid={Boolean(errors.privacyConsent)} className="min-w-0 flex-1 gap-2">
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id={`${idPrefix}-privacy-consent`}
                    ref={field.ref}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-required="true"
                    aria-invalid={Boolean(errors.privacyConsent)}
                    className="mt-0.5"
                  />
                  <FieldLabel htmlFor={`${idPrefix}-privacy-consent`} className="nanum-regular text-sm">
                    <span className="text-foreground">
                      (필수){" "}
                      <a
                        href="/privacy#items"
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand underline underline-offset-4"
                      >
                        개인정보처리방침
                      </a>
                      에 동의합니다. <Required />
                    </span>
                  </FieldLabel>
                </div>
                <FieldError errors={[errors.privacyConsent]} />
              </Field>
            )}
          />
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="bg-brand px-5 nanum-bold text-brand-foreground hover:bg-brand/85"
          >
            {isSubmitting ? "접수 중..." : "문의하기"}
            <Send aria-hidden="true" />
          </Button>
        </div>

        {status === "error" && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 nanum-regular text-sm text-destructive"
          >
            문의를 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
      </form>

      <ContactSuccessDialog
        open={status === "success"}
        onOpenChange={(open) => !open && setStatus("idle")}
      />
    </section>
  );
}

function Required() {
  return (
    <span aria-hidden="true" className="text-brand">
      *
    </span>
  );
}
