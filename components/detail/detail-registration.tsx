import {
  ArrowUpRight,
  Asterisk,
  BellRing,
  CalendarCheck,
  CalendarDays,
  HandHeart,
} from "lucide-react";

import {
  formatCurrency,
  formatMarathonDate,
  getAdditionalRegistrations,
} from "@/lib/marathons";
import type { MarathonDetailData } from "@/lib/marathon-pages";
import { APP_INSTAGRAM_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 대회 상세 — 대회 기간 · 접수 정보 · 런조아 소식 (runzoa.com과 같은 디자인)

const CARD = "flex flex-col overflow-hidden rounded-2xl border bg-card";
const CARD_HEAD = "flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6";
const PILL =
  "ml-auto inline-flex h-6 items-center gap-1 rounded-full px-2.5 nanum-bold text-xs";
const PILL_OUTLINE = cn(
  PILL,
  "border border-brand text-brand transition-colors hover:bg-brand hover:text-brand-foreground",
);

export function DetailRegistration({ data }: { data: MarathonDetailData }) {
  const { marathon, status, additionalStatus } = data;
  const { event, registration } = marathon;

  const prices = Object.entries(registration.price ?? {}).filter(
    (entry): entry is [string, number | string] => entry[1] !== null,
  );
  const schedule = Object.entries(event.schedule ?? {});
  const additionals = getAdditionalRegistrations(marathon);
  const refund = registration.refund;
  const hasRefund = Boolean(refund?.endDate || refund?.policy);
  const hasRegistrationInfo = Boolean(
    registration.startDate ||
      registration.endDate ||
      prices.length > 0 ||
      additionals.length > 0 ||
      hasRefund,
  );
  const additionalOpen = additionalStatus === "접수중";

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* 대회 기간 */}
      <section aria-labelledby="detail-event-title" className={cn(CARD, "min-h-80")}>
        <div className={CARD_HEAD}>
          <CalendarDays className="size-5 shrink-0 text-brand" aria-hidden="true" />
          <h2 id="detail-event-title" className="paperlogy-semibold text-lg">
            대회 기간
          </h2>
          {event.site && (
            <a href={event.site} target="_blank" rel="noopener noreferrer" className={PILL_OUTLINE}>
              대회 사이트
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5 nanum-regular md:p-6">
          <div className="space-y-1 text-sm text-muted-foreground">
            <Line color="text-red-400">대회 시작 : {formatMarathonDate(event.startDate)}</Line>
            <Line color="text-blue-400">
              대회 종료 : {formatMarathonDate(event.endDate ?? event.startDate)}
              {event.endTime && ` · ${event.endTime}`}
            </Line>
          </div>

          {schedule.length > 0 ? (
            <div className="mt-6 overflow-hidden rounded-xl border bg-muted/20 text-sm">
              <div className="divide-y">
                {schedule.map(([time, description]) =>
                  typeof description === "string" ? (
                    <ScheduleRow key={`${time}-${description}`} time={time} text={description} />
                  ) : (
                    // 여러 날 대회: 날짜별로 묶어서 보여줘요
                    <div key={time}>
                      <h3 className="border-b bg-muted/40 px-3 py-2.5 nanum-bold text-sm text-foreground">
                        {formatMarathonDate(time)}
                      </h3>
                      <div className="divide-y">
                        {Object.entries(description).map(([nestedTime, nestedText]) => (
                          <ScheduleRow
                            key={`${time}-${nestedTime}-${nestedText}`}
                            time={nestedTime}
                            text={nestedText}
                          />
                        ))}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          ) : (
            <Empty>등록된 상세 일정이 없습니다.</Empty>
          )}
        </div>
      </section>

      {/* 접수 정보 */}
      <section aria-labelledby="detail-registration-title" className={cn(CARD, "lg:min-h-80")}>
        <div className={CARD_HEAD}>
          <CalendarCheck className="size-5 shrink-0 text-brand" aria-hidden="true" />
          <h2 id="detail-registration-title" className="paperlogy-semibold text-lg">
            접수 정보
          </h2>
          {additionalOpen && registration.site ? (
            <a
              href={registration.site}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(PILL, "bg-brand text-brand-foreground hover:bg-brand/90")}
            >
              추가 접수중
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ) : additionalOpen ? (
            <span className={cn(PILL, "bg-brand text-brand-foreground")}>추가 접수중</span>
          ) : additionalStatus === "접수예정" ? (
            <span className={cn(PILL, "bg-blue-500 text-white")}>추가 접수 예정</span>
          ) : status === "접수미정" ? (
            <span className={cn(PILL, "bg-emerald-600 text-white")}>접수 미정</span>
          ) : status === "접수마감" ? (
            <span className={cn(PILL, "bg-gray-400 text-white")}>접수 마감</span>
          ) : status === "대회취소" ? (
            <span className={cn(PILL, "bg-muted text-muted-foreground")}>대회 취소</span>
          ) : registration.site ? (
            <a
              href={registration.site}
              target="_blank"
              rel="noopener noreferrer"
              className={PILL_OUTLINE}
            >
              접수 사이트
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5 nanum-regular md:p-6">
          {hasRegistrationInfo ? (
            <>
              <div className="space-y-1 text-sm text-muted-foreground">
                <Line color="text-red-400">
                  접수 시작 :{" "}
                  {registration.startDate
                    ? `${formatMarathonDate(registration.startDate)}${registration.startTime ? ` · ${registration.startTime}` : ""}`
                    : "일정 미정"}
                </Line>
                <Line color="text-blue-400">
                  접수 마감 :{" "}
                  {registration.endDate
                    ? `${formatMarathonDate(registration.endDate)}${registration.endTime ? ` · ${registration.endTime}` : ""}`
                    : registration.startDate
                      ? "선착순 마감"
                      : "-"}
                </Line>
              </div>

              {prices.length > 0 && (
                <div className="mt-6 overflow-hidden rounded-xl border bg-muted/20 text-sm">
                  <dl className="divide-y">
                    {prices.map(([distance, price]) => (
                      <div key={distance} className="grid grid-cols-[130px_minmax(0,1fr)]">
                        <dt className="flex items-center justify-center border-r px-2 py-2.5 text-center text-sm text-muted-foreground">
                          {distance}
                        </dt>
                        <dd className="min-w-0 px-3 py-2.5 text-right text-sm leading-5 text-muted-foreground">
                          {typeof price === "number"
                            ? formatCurrency(price, registration.currency ?? "KRW")
                            : price}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {additionals.map((add, index) => (
                <div
                  key={`${add.distance ?? "all"}-${index}`}
                  className="mt-6 space-y-1 text-sm text-muted-foreground"
                >
                  {add.distance && (
                    <h3 className="nanum-bold text-foreground">{add.distance} 추가 접수</h3>
                  )}
                  {add.startDate && (
                    <Line color="text-red-400">
                      추가 접수 시작 :{" "}
                      {`${formatMarathonDate(add.startDate)}${add.startTime ? ` · ${add.startTime}` : ""}`}
                    </Line>
                  )}
                  <Line color="text-blue-400">
                    추가 접수 마감 :{" "}
                    {add.endDate
                      ? `${formatMarathonDate(add.endDate)}${add.endTime ? ` · ${add.endTime}` : ""}`
                      : add.startDate
                        ? "선착순 마감"
                        : "-"}
                  </Line>
                  {add.memo && (
                    <Line color="text-amber-400">
                      <span className="break-keep">{add.memo}</span>
                    </Line>
                  )}
                </div>
              ))}

              {hasRefund && refund && (
                <div className="mt-6 rounded-xl border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
                  <h3 className="nanum-bold text-foreground">환불 안내</h3>
                  {refund.endDate && (
                    <p className="mt-1">환불 신청 마감 : {formatMarathonDate(refund.endDate)}</p>
                  )}
                  {refund.policy && <p className="mt-1 break-keep leading-5">{refund.policy}</p>}
                </div>
              )}
            </>
          ) : (
            <Empty>등록된 접수 정보가 없습니다.</Empty>
          )}
        </div>
      </section>

      {/* 런조아 소식 (runzoa.com의 뉴스레터 구독 카드 자리 — 뉴스레터가 생기기 전까지 인스타그램으로 연결) */}
      <section aria-labelledby="detail-news-title" className={cn(CARD, "min-h-80")}>
        <div className={CARD_HEAD}>
          <BellRing className="size-5 shrink-0 text-brand" aria-hidden="true" />
          <h2 id="detail-news-title" className="paperlogy-semibold text-lg">
            런조아 소식
          </h2>
        </div>

        <div className="flex flex-1 nanum-regular">
          <div className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-linear-to-br from-brand/8 via-background to-amber-50 px-5 py-8 text-center dark:to-amber-500/5">
            <span
              className="absolute -top-12 -right-10 size-32 rounded-full bg-brand/5"
              aria-hidden="true"
            />
            <span
              className="absolute -bottom-14 -left-10 size-32 rounded-full bg-amber-300/10"
              aria-hidden="true"
            />

            <span className="relative flex size-12 items-center justify-center rounded-full bg-background text-brand ring-1 ring-brand/10">
              <BellRing className="size-5" aria-hidden="true" />
            </span>
            <p className="relative mt-4 paperlogy-regular text-2xl text-foreground">
              러닝 소식을 놓치지 마세요!
            </p>
            <p className="relative mt-2 text-sm leading-5.5 text-muted-foreground">
              새로운 대회 일정과 접수 오픈 소식을
              <br />
              런조아가 한눈에 정리해 드려요.
            </p>

            <div className="relative mt-4 flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full border bg-background/80 px-2.5 py-1">
                <CalendarDays className="size-3.5 text-blue-500" aria-hidden="true" />
                대회 일정
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border bg-background/80 px-2.5 py-1">
                <CalendarCheck className="size-3.5 text-violet-500" aria-hidden="true" />
                접수 오픈
              </span>
            </div>

            <a
              href={APP_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="relative mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors hover:bg-brand/90"
            >
              <HandHeart className="size-4" aria-hidden="true" />
              인스타그램 팔로우
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Line({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <Asterisk className={cn("size-4.5 shrink-0", color)} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function ScheduleRow({ time, text }: { time: string; text: string }) {
  const isShuttle = text.startsWith("셔틀버스");
  return (
    <div className="grid grid-cols-[85px_minmax(0,1fr)]">
      <span
        className={cn(
          "flex items-center justify-center border-r px-2 py-2.5 text-center text-sm tabular-nums",
          isShuttle ? "bg-brand nanum-bold text-brand-foreground" : "text-muted-foreground",
        )}
      >
        {time}
      </span>
      <span className="min-w-0 px-3 py-2.5 text-sm leading-5 text-muted-foreground">{text}</span>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex min-h-24 flex-1 items-center justify-center rounded-xl border bg-muted/20 px-4 text-center text-sm text-muted-foreground first:mt-0">
      {children}
    </div>
  );
}
