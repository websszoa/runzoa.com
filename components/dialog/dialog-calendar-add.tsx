"use client";

import { cn } from "@/lib/utils";
import { DIALOG_BUTTON, DIALOG_YELLOW_BUTTON, DialogLayout } from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import type { CalendarStep } from "@/lib/kakao/types";
import { Dialog } from "@/components/ui/dialog";
import { CalendarDays, Check, LoaderCircle, TriangleAlert } from "lucide-react";
import type {
  AddJob,
  CalendarAdd,
} from "@/components/calendar/use-calendar-add";

// 톡캘린더 추가 창: 추가하는 중(단계) → 추가 완료(저장한 내용) 또는 실패

// 서버가 실제로 하고 있는 일 (app/kakao-calendar/route.ts에서 단계마다 보내줘요)
const STEPS: { id: CalendarStep; label: string }[] = [
  { id: "login", label: "로그인 확인" },
  { id: "connection", label: "카카오 연결" },
  { id: "saving", label: "톡캘린더에 저장" },
];

export function CalendarAddDialog({ adder }: { adder: CalendarAdd }) {
  const { job, open, setOpen, add } = adder;
  if (!job) return null;
  const { result } = job;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogLayout
        title={
          result === null
            ? "톡캘린더에 추가하고 있어요"
            : result.type === "error"
              ? "추가를 완료하지 못했어요"
              : result.alreadyAdded
                ? "이미 추가한 일정이에요"
                : "톡캘린더에 추가했어요! 🎉"
        }
        // 추가 완료 창은 아래에 저장한 내용이 나와서 설명이 없어요
        description={
          result?.type !== "done"
            ? job.item.name
            : result.alreadyAdded && "톡캘린더에서 일정을 확인해 보세요."
        }
      >
        {result === null ? (
          <Progress job={job} />
        ) : result.type === "error" ? (
          <>
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 break-keep nanum-regular text-sm leading-6 text-destructive"
            >
              <TriangleAlert
                className="mt-1 size-4 shrink-0"
                aria-hidden="true"
              />
              {result.message}
            </p>
            <div className="space-y-1.5">
              <OpenCalendarButton />
              <Button
                type="button"
                variant="outline"
                className={DIALOG_BUTTON}
                onClick={() => add(job.item)}
              >
                다시 시도하기
              </Button>
            </div>
          </>
        ) : (
          <>
            <dl className="space-y-2.5 rounded-lg bg-muted/50 p-4 nanum-regular text-sm leading-5">
              {result.saved.map(({ label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <dt className="w-14 shrink-0 whitespace-nowrap text-muted-foreground">
                    {label}
                  </dt>
                  <dd
                    className={cn(
                      "min-w-0 flex-1 break-keep wrap-anywhere",
                      label === "대회명" && "nanum-bold",
                    )}
                  >
                    {/^https?:\/\//.test(value) ? (
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="line-clamp-2 break-all text-brand underline underline-offset-4"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="space-y-1.5">
              <OpenCalendarButton />
              <Button
                type="button"
                variant="outline"
                className={DIALOG_BUTTON}
                onClick={() => setOpen(false)}
              >
                계속 둘러보기
              </Button>
            </div>
          </>
        )}
      </DialogLayout>
    </Dialog>
  );
}

function Progress({ job }: { job: AddJob }) {
  const current = STEPS.findIndex((step) => step.id === job.step);

  return (
    <div className="space-y-4 nanum-regular text-sm">
      <p role="status" className="sr-only">
        {STEPS[current].label} 중
      </p>
      <ol className="space-y-3 rounded-lg bg-muted/50 p-4">
        {STEPS.map(({ id, label }, index) => (
          <li
            key={id}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "flex items-center gap-3",
              index > current && "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border",
                index <= current &&
                  "border-[#FEE500] bg-[#FEE500] text-[#191919]",
              )}
              aria-hidden="true"
            >
              {index < current ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : index === current ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <span className="text-xs">{index + 1}</span>
              )}
            </span>
            <span className={cn(index === current && "nanum-bold")}>
              {label}
            </span>
            <span className="ml-auto text-xs text-muted-foreground">
              {index < current
                ? "완료"
                : index === current
                  ? "진행 중"
                  : "대기"}
            </span>
          </li>
        ))}
      </ol>
      <p className="break-keep text-center leading-6 text-muted-foreground">
        창을 닫아도 추가는 계속돼요.
      </p>
    </div>
  );
}

function OpenCalendarButton() {
  return (
    <Button
      className={DIALOG_YELLOW_BUTTON}
      nativeButton={false}
      render={
        <a
          href="https://calendar.kakao.com/"
          target="_blank"
          rel="noopener noreferrer"
        />
      }
    >
      <CalendarDays className="size-4" aria-hidden="true" />
      톡캘린더에서 확인하기
    </Button>
  );
}
