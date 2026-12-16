import "server-only";

import { cacheLife } from "next/cache";
import { z } from "zod";

import {
  APP_EMAIL,
  APP_INSTAGRAM_URL,
  APP_NAME,
  APP_PHONE,
  APP_SITE_URL,
  APP_TOSS_URL,
} from "@/lib/constants";
import { escapeHtml } from "@/lib/email/email-layout";
import {
  type Marathon,
  getActiveRegistration,
  getClosingLabel,
  getKoreanToday,
  getOpenRegistrations,
  getRegionLabel,
  getUpcomingRegistrations,
  isDomestic,
} from "@/lib/marathons";

// 뉴스레터 한 통 (관리자 발송 화면 → Resend Broadcast · /newsletter 페이지의 샘플도 같은 HTML이에요)
// 디자인: 회색 바탕 + 흰 카드(595px) + 빨간 강조, 밑줄 소제목, 왼쪽 빨간 선 상자
// 광고성 정보라 정보통신망법에 맞춰 넣는 것:
// - 제목 맨 앞 "(광고)"
// - 보낸 곳 이름·연락처, 수신거부 방법 (메일 맨 아래)

export const newsletterIssueSchema = z.object({
  subject: z.string().trim().min(1, "제목을 입력해 주세요.").max(80, "제목은 80자까지예요."),
  previewText: z.string().trim().max(120, "미리보기 문구는 120자까지예요."),
  body: z.string().trim().max(5000, "본문은 5,000자까지예요."),
  includeUpcoming: z.boolean(), // 2주 안에 접수가 시작되는 대회
  includeClosing: z.boolean(), // 1주 안에 접수가 끝나는 대회
});

export type NewsletterIssue = z.infer<typeof newsletterIssueSchema>;

/** Resend가 받는 사람마다 수신거부 주소로 바꿔 넣는 자리 */
export const RESEND_UNSUBSCRIBE_URL = "{{{RESEND_UNSUBSCRIBE_URL}}}";

/** /newsletter 페이지 샘플에 들어가는 내용 (실제로 보낼 때는 관리자가 써요) */
export const SAMPLE_ISSUE: NewsletterIssue = {
  subject: "이번 주 마라톤 접수 소식",
  previewText: "놓치기 쉬운 접수 일정, 런조아가 챙겨드려요.",
  body: [
    "안녕하세요.\n마라톤 정보 플랫폼 런조아(RUNZOA)입니다.",
    "이번 주에 접수가 시작되는 대회와 마감이 다가온 대회를 정리했어요. 인기 대회는 접수 시작 몇 시간 만에 마감되기도 하니, 일정을 미리 확인하고 알림을 맞춰 두세요.",
  ].join("\n\n"),
  includeUpcoming: true,
  includeClosing: true,
};

const UPCOMING_DAYS = 14;
const CLOSING_DAYS = 7;
const MAX_RACES = 10;

// 색 (참고 메일과 같은 값)
const C = {
  page: "#f8f8f9",
  text: "#424240",
  heading: "#252525",
  body: "#555555",
  muted: "#888888",
  line: "#e5e5e5",
  red: "#d62828",
  link: "#b91c1c",
  footer: "#f9f9f9",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif";

export function newsletterSubject(subject: string): string {
  return `(광고) ${subject.replace(/^\(광고\)\s*/, "")}`;
}

/**
 * 메일 HTML
 * @param unsubscribeUrl 실제 발송은 RESEND_UNSUBSCRIBE_URL, 테스트·샘플은 마이페이지 주소
 * @param now 이 시각 기준으로 대회를 골라요. (샘플 페이지에서 날짜를 바꿔 볼 때)
 */
export function renderNewsletter(issue: NewsletterIssue, unsubscribeUrl: string, now = Date.now()) {
  const today = getKoreanToday(now);
  const sections = getRaceSections(issue, now);
  const title = issue.subject.replace(/^\(광고\)\s*/, "");

  const paragraphs = issue.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => escapeHtml(p).replaceAll("\n", "<br>"))
    .join("<br><br>");

  const raceBlocks = sections.length
    ? sections.map((s) => sectionTitle(s.title) + raceList(s.races)).join("")
    : row(
        `<p style="margin:0;font-size:14px;line-height:24px;color:${C.muted}">이번 주에는 새로 시작하거나 마감되는 접수 일정이 없어요.</p>`,
        "20px 21px 0",
      );

  return `<!doctype html>
<html lang="ko">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:${C.page};font-family:${FONT};color:${C.body}">
${issue.previewText ? `<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(issue.previewText)}</div>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${C.page}">
<tr><td align="center" style="padding:30px 12px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="595" style="width:100%;max-width:595px;background:#ffffff;text-align:left">
<tr><td style="padding:33px 20px 23px;font-size:29px;line-height:36px;color:${C.text};font-weight:400">
${escapeHtml(title)}<br><span style="color:${C.red}">${formatDate(today)} 마라톤 소식</span>
</td></tr>
<tr><td height="1" style="background:${C.line};font-size:0;line-height:0">&nbsp;</td></tr>
${paragraphs ? row(`<p style="margin:0;font-size:14px;line-height:24px;color:${C.body}">${paragraphs}</p>`, "25px 21px 8px") : ""}
${raceBlocks}
${row(
  callout(
    "런조아 공식 채널 안내",
    [
      ["런조아 사이트", APP_SITE_URL],
      ["런조아 인스타", APP_INSTAGRAM_URL],
      ["런조아 토스 미니앱", APP_TOSS_URL],
    ],
  ),
  "30px 21px 0",
)}
${row(
  `<p style="margin:0;font-size:14px;line-height:24px;color:${C.body}">대회 일정은 주최 측 사정으로 바뀔 수 있어요. 신청 전에 공식 홈페이지를 꼭 확인해 주세요.<br><br>감사합니다.<br><strong style="color:${C.text}">런조아(RUNZOA) 운영팀 드림</strong></p>`,
  "24px 21px 34px",
)}
<tr><td style="padding:23px 21px 28px;background:${C.footer};font-size:12px;line-height:20px;color:${C.muted}">${legalFooter(unsubscribeUrl)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** 메일에 들어갈 대회 수 (관리자 화면에서 미리 보여줘요) */
export function countRaces(
  issue: Pick<NewsletterIssue, "includeUpcoming" | "includeClosing">,
  now = Date.now(),
) {
  return getRaceSections(issue, now).reduce((sum, s) => sum + s.races.length, 0);
}

// ==========================================================
// 대회 고르기
// ==========================================================

type RaceRow = { name: string; href: string; badge: string; meta: string };

function getRaceSections(
  issue: Pick<NewsletterIssue, "includeUpcoming" | "includeClosing">,
  now: number,
): { title: string; races: RaceRow[] }[] {
  const today = getKoreanToday(now);
  const sections: { title: string; races: RaceRow[] }[] = [];

  if (issue.includeUpcoming) {
    const until = addDays(today, UPCOMING_DAYS);
    const races = getUpcomingRegistrations(now)
      .filter(isDomestic)
      .filter((m) => {
        const { startDate } = getActiveRegistration(m, now);
        return startDate && startDate <= until;
      })
      .slice(0, MAX_RACES)
      .map((m) => {
        const { startDate, startTime } = getActiveRegistration(m, now);
        return raceRow(m, `${formatDate(startDate!)}${startTime ? ` ${startTime}` : ""} 접수 시작`);
      });
    if (races.length) sections.push({ title: "곧 접수가 시작되는 대회", races });
  }

  if (issue.includeClosing) {
    const until = addDays(today, CLOSING_DAYS);
    const races = getOpenRegistrations(now)
      .filter(isDomestic)
      .filter((m) => {
        const { endDate } = getActiveRegistration(m, now);
        return endDate && endDate <= until;
      })
      .slice(0, MAX_RACES)
      .map((m) => raceRow(m, getClosingLabel(m, now)));
    if (races.length) sections.push({ title: "접수 마감이 다가온 대회", races });
  }

  return sections;
}

function raceRow(m: Marathon, badge: string): RaceRow {
  return {
    name: m.name,
    href: `${APP_SITE_URL}/marathon/${m.slug}`,
    badge,
    meta: `${formatDate(m.event.startDate)} 개최 · ${getRegionLabel(m)}`,
  };
}

// ==========================================================
// HTML 조각 (메일 앱은 CSS 파일을 못 써서 style을 직접 넣어요)
// ==========================================================

function row(html: string, padding: string): string {
  return `<tr><td style="padding:${padding}">${html}</td></tr>`;
}

function sectionTitle(title: string): string {
  return row(
    `<div style="font-size:17px;font-weight:bold;color:${C.heading};padding-bottom:12px;border-bottom:2px solid ${C.text}">${escapeHtml(title)}</div>`,
    "30px 21px 0",
  );
}

function raceList(races: RaceRow[]): string {
  const items = races
    .map(
      (r) =>
        `<tr><td style="padding:14px 0;border-bottom:1px solid ${C.line}"><a href="${escapeHtml(r.href)}" style="text-decoration:none;color:${C.text}"><span style="display:block;font-size:12px;font-weight:bold;line-height:18px;color:${C.red}">${escapeHtml(r.badge)}</span><span style="display:block;margin-top:2px;font-size:15px;font-weight:bold;line-height:22px;color:${C.heading}">${escapeHtml(r.name)}</span><span style="display:block;margin-top:2px;font-size:13px;line-height:20px;color:${C.muted}">${escapeHtml(r.meta)}</span></a></td></tr>`,
    )
    .join("");
  return row(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items}</table>`,
    "4px 21px 0",
  );
}

function callout(title: string, links: [string, string][]): string {
  const lines = links
    .map(
      ([label, href]) =>
        `<strong>${escapeHtml(label)} :</strong> <a href="${escapeHtml(href)}" style="color:${C.link};word-break:break-all">${escapeHtml(href)}</a>`,
    )
    .join("<br>");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};border-left:3px solid ${C.red}"><tr><td style="padding:14px 16px;font-size:14px;line-height:25px;color:${C.body}"><strong style="color:${C.text}">${escapeHtml(title)}</strong><br>${lines}</td></tr></table>`;
}

function legalFooter(unsubscribeUrl: string): string {
  const url = escapeHtml(unsubscribeUrl);
  return [
    `보낸 곳: ${APP_NAME}(RUNZOA) · ${escapeHtml(APP_EMAIL)} · ${escapeHtml(APP_PHONE)}`,
    `이 메일은 ${APP_NAME} 뉴스레터(광고성 정보) 수신에 동의하신 분께 보내드려요.`,
    `더 받고 싶지 않다면 <a href="${url}" style="color:${C.muted}">수신거부(구독 취소)</a>를 눌러 주세요. / <a href="${url}" style="color:${C.muted}">Unsubscribe</a>`,
  ].join("<br>");
}

// ==========================================================
// 날짜
// ==========================================================

/** 뉴스레터를 보내는 요일 (월요일) · 샘플 페이지에서 고를 수 있는 주 */
const SAMPLE_WEEKS_BEFORE = 4;
const SAMPLE_WEEKS_AFTER = 3;

export type SampleDate = { date: string; label: string; isThisWeek: boolean };

/** 샘플 페이지의 날짜 목록: 지난 4주 ~ 앞으로 3주의 월요일 */
export async function getNewsletterSampleDates(): Promise<SampleDate[]> {
  "use cache";
  cacheLife("hours");

  const today = getKoreanToday(Date.now());
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const thisMonday = addDays(today, -((weekday + 6) % 7));
  const dates: SampleDate[] = [];
  for (let week = -SAMPLE_WEEKS_BEFORE; week <= SAMPLE_WEEKS_AFTER; week++) {
    const date = addDays(thisMonday, week * 7);
    dates.push({ date, label: formatDate(date), isThisWeek: week === 0 });
  }
  return dates;
}

/** 샘플 날짜가 목록 범위 안인지 (아무 날짜나 계산하지 않게) */
export function isSampleDateInRange(date: string, now = Date.now()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return false;
  const today = getKoreanToday(now);
  return date >= addDays(today, -(SAMPLE_WEEKS_BEFORE + 1) * 7) && date <= addDays(today, (SAMPLE_WEEKS_AFTER + 1) * 7);
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "12월 20일(토)" */
function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEKDAYS[d.getUTCDay()]})`;
}
