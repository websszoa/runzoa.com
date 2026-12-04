import {
  ArrowUpRight,
  Asterisk,
  CalendarCheck,
  CalendarDays,
} from "lucide-react";

import { DetailCalendar } from "@/components/detail/detail-calendar";
import { CARD, CARD_BODY, CARD_HEAD, PILL, PILL_OUTLINE } from "@/components/detail/detail-card";
import {
  formatCurrency,
  formatMarathonDate,
  getAdditionalRegistrations,
} from "@/lib/marathons";
import type { CalendarItem, MarathonDetailData } from "@/lib/pages";
import { cn } from "@/lib/utils";

// 대회 상세 — 대회 기간 · 접수 정보 · 캘린더 추가

// 카드 3개가 같이 쓰는 모양: 위쪽 날짜 줄 · 아래 네모 칸과 그 안의 한 줄
// 카드가 좁아지는 화면에서는 날짜가 한 줄에 들어가게 글씨를 조금 줄여요.
const NARROW = "max-[359px]:text-[13px] lg:max-xl:text-[13px]";
const LINES = cn("space-y-1 text-sm text-muted-foreground lg:max-xl:tracking-tight", NARROW);
const BOX = "mt-6 divide-y overflow-hidden rounded-xl border bg-muted/20 text-sm";
const ROW = cn("px-3 py-2.5 leading-5 break-keep wrap-anywhere text-muted-foreground", NARROW);

export function DetailRegistration({ data }: { data: MarathonDetailData }) {
  const { marathon, status, additionalStatus, calendarItems } = data;
  const { event, registration } = marathon;

  const prices = Object.entries(registration.price ?? {}).filter(
    (entry): entry is [string, number | string] => entry[1] !== null,
  );
  const schedule = Object.entries(event.schedule ?? {});
  const rounds = registration.rounds ?? [];
  const additionals = getAdditionalRegistrations(marathon);
  const refundEndDate = registration.refund?.endDate; // 환불 정책은 참가 안내에 나와요
  const hasRegistrationInfo = Boolean(
    registration.startDate ||
      registration.endDate ||
      rounds.length > 0 ||
      prices.length > 0 ||
      additionals.length > 0 ||
      refundEndDate,
  );
  const place = marathon.location.venue || marathon.location.address;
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

        <div className={CARD_BODY}>
          <div className={LINES}>
            <Line color="text-red-400">대회 시작 : {formatMarathonDate(event.startDate)}</Line>
            <Line color="text-blue-400">
              대회 종료 : {formatMarathonDate(event.endDate ?? event.startDate)}
              {event.endTime && ` ${event.endTime}`}
            </Line>
          </div>

          {schedule.length > 0 ? (
            <div className={BOX}>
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

        <div className={CARD_BODY}>
          {hasRegistrationInfo ? (
            <>
              <div className={LINES}>
                <Line color="text-red-400">
                  접수 시작 :{" "}
                  {registration.startDate
                    ? `${formatMarathonDate(registration.startDate)}${registration.startTime ? ` ${registration.startTime}` : ""}`
                    : "일정 미정"}
                </Line>
                <Line color="text-blue-400">
                  접수 마감 :{" "}
                  {registration.endDate
                    ? `${formatMarathonDate(registration.endDate)}${registration.endTime ? ` ${registration.endTime}` : ""}`
                    : registration.startDate
                      ? "선착순 마감"
                      : "-"}
                </Line>
                {refundEndDate && (
                  <Line color="text-amber-400">환불 마감 : {formatMarathonDate(refundEndDate)}</Line>
                )}
              </div>

              {/* 접수 차수 (얼리버드 · 정규 접수 등) */}
              {rounds.length > 0 && (
                <dl className={BOX}>
                  {rounds.map((round) => (
                    <InfoRow key={round.name} label={round.name}>
                      <span className="whitespace-nowrap">
                        {formatRoundDate(round.startDate)}
                        {round.startTime ? ` ${round.startTime}` : !round.endDate && "부터"}
                      </span>
                      {round.endDate && (
                        <>
                          {" "}
                          <span className="whitespace-nowrap">
                            ~ {formatRoundDate(round.endDate)}
                            {round.endTime && ` ${round.endTime}`}
                          </span>
                        </>
                      )}
                    </InfoRow>
                  ))}
                </dl>
              )}

              {prices.length > 0 && (
                <dl className={BOX}>
                  {prices.map(([distance, price]) => (
                    <InfoRow key={distance} label={distance}>
                      {typeof price === "number"
                        ? formatCurrency(price, registration.currency ?? "KRW")
                        : price}
                    </InfoRow>
                  ))}
                </dl>
              )}

              {additionals.map((add, index) => (
                <div
                  key={`${add.distance ?? "all"}-${index}`}
                  className={cn("mt-6", LINES)}
                >
                  {add.distance && (
                    <h3 className="nanum-bold text-foreground">{add.distance} 추가 접수</h3>
                  )}
                  {add.startDate && (
                    <Line color="text-red-400">
                      추가 접수 시작 :{" "}
                      {`${formatMarathonDate(add.startDate)}${add.startTime ? ` ${add.startTime}` : ""}`}
                    </Line>
                  )}
                  <Line color="text-blue-400">
                    추가 접수 마감 :{" "}
                    {add.endDate
                      ? `${formatMarathonDate(add.endDate)}${add.endTime ? ` ${add.endTime}` : ""}`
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
            </>
          ) : (
            <Empty>등록된 접수 정보가 없습니다.</Empty>
          )}
        </div>
      </section>

      {/* 캘린더 추가 (카카오톡 캘린더) */}
      <section
        id="detail-calendar"
        aria-labelledby="detail-calendar-title"
        className={cn(CARD, "lg:min-h-80")}
      >
        <DetailCalendar slug={marathon.slug} name={marathon.name} items={calendarItems}>
          {calendarItems.length > 0 ? (
            <>
              <div className={LINES}>
                <Line color="text-red-400">카카오톡 캘린더에 일정을 담아 보세요.</Line>
                <Line color="text-blue-400">
                  {getReminderText(calendarItems)}
                </Line>
              </div>

              <dl className={BOX}>
                {calendarItems.map((item) => (
                  <InfoRow key={item.kind} label={item.kind === "race" ? "대회일" : "접수일"}>
                    {formatMarathonDate(item.date)}
                    {item.time && ` ${item.time}`}
                  </InfoRow>
                ))}
                {place && <InfoRow label="장소">{place}</InfoRow>}
              </dl>
            </>
          ) : (
            <Empty>
              {status === "대회취소"
                ? "취소된 대회라 추가할 수 없어요."
                : "지난 대회라 추가할 수 없어요."}
            </Empty>
          )}
        </DetailCalendar>
      </section>
    </div>
  );
}

/** 알림 안내 (알림 시간은 lib/kakao/event.ts의 reminders · 시각이 없는 일정은 알림이 없어요) */
function getReminderText([race, registration]: CalendarItem[]) {
  if (race.time && registration?.time) return "대회 1시간 전, 접수 10분 전에 알림이 와요.";
  if (race.time && registration) return "대회일정은 하루 전, 1시간 전에 알림이 와요.";
  if (race.time) return "일정은 하루 전, 한 시간 전에 알림이 와요.";
  if (registration?.time) return "접수일정은 하루 전, 10분 전에 알림이 와요.";
  return "시작 시각이 나오지 않아 종일 일정으로 담겨요.";
}

/** "대회일 : 2027년 3월 6일(토) 09:00" · "10KM : 50,000원" */
function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={ROW}>
      <dt className="inline">{label} : </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

/** "2월 1일(월)" — 좁은 화면에서 줄이 바뀌지 않게 연도는 빼요 */
function formatRoundDate(date: string) {
  return formatMarathonDate(date).replace(/^\d+년 /, "");
}

function Line({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <Asterisk className={cn("size-4.5 shrink-0", color)} aria-hidden="true" />
      <span className="break-keep">{children}</span>
    </p>
  );
}

/** "07:00 : 36K 출발" (내용이 길면 시각 옆에서 줄이 바뀌어요) */
function ScheduleRow({ time, text }: { time: string; text: string }) {
  const isShuttle = text.startsWith("셔틀버스");
  return (
    <div className={cn(ROW, "flex gap-1")}>
      <span className={cn("shrink-0 tabular-nums", isShuttle && "nanum-bold text-brand")}>
        {time} :
      </span>
      <span className="min-w-0">{text}</span>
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
