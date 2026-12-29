import {
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
} from "lucide-react";

import { DetailCalendar } from "@/components/detail/detail-calendar";
import {
  BOX,
  CARD,
  CARD_BODY,
  CARD_HEAD,
  Empty,
  InfoRow,
  LINES,
  Line,
  PILL,
  PILL_OUTLINE,
  ROW,
} from "@/components/detail/detail-card";
import {
  formatCurrency,
  formatMarathonDate,
  getAdditionalRegistrations,
  isMonthOnlyDate,
  isPlannedMarathon,
} from "@/lib/marathons";
import { getBadgeColor } from "@/components/marathon/marathon-status-badge";
import type { CalendarItem, MarathonDetailData } from "@/lib/pages";
import { cn } from "@/lib/utils";

// 대회 상세 — 대회 기간 · 접수 정보 · 캘린더 추가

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
            {/* 월만 나온 대회예정("2027-05")은 종료일이 없어서 시작 줄만 */}
            {!isMonthOnlyDate(event.startDate) && (
              <Line color="text-blue-400">
                대회 종료 : {formatMarathonDate(event.endDate ?? event.startDate)}
                {event.endTime && ` ${event.endTime}`}
              </Line>
            )}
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
          ) : isPlannedMarathon(marathon) ? (
            // 대회예정: 상단 배지와 같은 남색
            <span className={cn(PILL.replace("nanum-bold", "nanum-regular"), getBadgeColor("대회예정"))}>
              대회예정
            </span>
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

              {/* 접수 차수 (얼리버드 · 정규 접수 등) — 가격표 아래, 빨강 · 파랑 별을 번갈아 */}
              {rounds.length > 0 && (
                <div className={cn("mt-6", LINES)}>
                  {rounds.map((round, index) => (
                    <Line
                      key={round.name}
                      color={index % 2 === 0 ? "text-red-400" : "text-blue-400"}
                    >
                      {round.name} :{" "}
                      <span className="whitespace-nowrap">
                        {`${formatRoundDate(round.startDate)}${round.startTime ? ` ${round.startTime}` : ""}`}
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
                    </Line>
                  ))}
                </div>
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
        <DetailCalendar
          slug={marathon.slug}
          name={marathon.name}
          items={calendarItems}
          rows={[
            ...calendarItems.map(({ kind, date, time }) => ({
              label: kind === "race" ? "대회일" : "접수일",
              value: `${formatMarathonDate(date)}${time ? ` ${time}` : ""}`,
            })),
            ...(place ? [{ label: "장소", value: place }] : []),
          ]}
          notice={
            calendarItems.length > 0
              ? getReminderText(calendarItems)
              : status === "대회취소"
                ? "취소된 대회라 추가할 수 없어요."
                : isMonthOnlyDate(event.startDate)
                  ? "개최일이 확정되면 추가할 수 있어요."
                  : "지난 대회라 추가할 수 없어요."
          }
        />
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

/** "2월 1일(월)" — 차수 줄이 길어 연도는 빼요 (연도는 위 접수 시작에 있어요) */
function formatRoundDate(date: string) {
  return formatMarathonDate(date).replace(/^\d+년 /, "");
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
