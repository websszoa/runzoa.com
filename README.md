```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest ./

# 2. shadcn/ui 초기화
npx shadcn@latest init

# 3. 폼 처리 & 유효성 검사
npm install react-hook-form zod @hookform/resolvers

# 4. Supabase (데이터베이스 & 인증)
npm install @supabase/supabase-js @supabase/ssr

# 5. 이메일 발송
npm install resend
```

```bash
# 컴포넌트 추가
npx shadcn@latest add button
npx shadcn@latest add sonner
npx shadcn@latest add sheet
npx shadcn@latest add scroll-area
npx shadcn@latest add separator
npx shadcn@latest add textarea
npx shadcn@latest add input
npx shadcn@latest add badge
npx shadcn@latest add dialog
npx shadcn@latest add checkbox
npx shadcn@latest add avatar
npx shadcn@latest add select
npx shadcn@latest add field
npx shadcn@latest add label
npx shadcn@latest add tooltip
npx shadcn@latest add skeleton
```

## Vercel · Supabase CLI

터미널에서 배포와 데이터베이스를 관리하는 도구예요. 설치하지 않고 `npx`로 실행해요.
(`npm i -g`로 전역 설치하면 Mac에서 권한 오류(EACCES)가 날 수 있어요.)

```bash
# Vercel (배포 · 환경 변수)
npx vercel login      # 로그인 (브라우저가 열려요)
npx vercel whoami     # 로그인 확인
npx vercel logout     # 로그아웃

# Supabase (데이터베이스 · 회원)
npx supabase login          # 로그인 (브라우저에 나온 인증 코드를 터미널에 입력)
npx supabase projects list  # 로그인 확인
npx supabase logout         # 로그아웃
```

- **로그인은 컴퓨터마다 한 번만 하면 돼요.** 로그인 정보는 프로젝트 폴더가 아니라 컴퓨터에 저장돼요.
- **인증 코드와 액세스 토큰은 git에 올리거나 다른 사람에게 보내지 않아요.** 계정의 모든 프로젝트를 관리할 수 있는 권한이에요.
- **⚠️ `npx vercel --prod`는 실제 사이트에 바로 배포돼요.** 테스트할 때는 `--prod` 없이 `npx vercel`로 미리보기 배포를 해요.
- **⚠️ `npx supabase config push`는 쓰지 않아요.** 운영 중인 로그인 설정을 덮어쓸 수 있어요. Redirect URLs 등은 대시보드에서 바꿔요.

## 주소(URL) 구조

> 기존 runzoa.com의 주소(`/marathon-list`, `/marathon-calendar`, `/support` 등)로 들어오면 새 주소로 보내요(308). 목록은 `next.config.ts`의 `LEGACY_REDIRECTS`와 `proxy.ts`(`/marathon-calendar`)에 있어요.

| 페이지                                 | 주소                                      | 파일 위치                                       | 색인            |
| -------------------------------------- | ----------------------------------------- | ----------------------------------------------- | --------------- |
| 홈                                     | `/`                                       | `app/page.tsx`                                  | O               |
| 대회일정                               | `/marathon`                               | `app/marathon/page.tsx`                         | O               |
| 접수중                                 | `/marathon/open`                          | `app/marathon/open/page.tsx`                    | O               |
| 곧 접수 시작                           | `/marathon/upcoming`                      | `app/marathon/upcoming/page.tsx`                | O               |
| 접수 미정                              | `/marathon/tba`                           | `app/marathon/tba/page.tsx`                     | O               |
| 접수 마감                              | `/marathon/closed`                        | `app/marathon/closed/page.tsx`                  | O               |
| 월별                                   | `/marathon/month/2026-12`                 | `app/marathon/month/[month]/page.tsx`           | O               |
| 대회 상세                              | `/marathon/gyeongju-cherry-marathon-2026` | `app/marathon/[slug]/page.tsx`                  | O               |
| 런조아 소개                            | `/about`                                  | `app/about/page.tsx`                            | O               |
| 공지사항                               | `/notice`                                 | `app/notice/page.tsx` (내용: `lib/document.ts`) | O               |
| 이용약관 · 개인정보처리방침 · 운영정책 | `/terms` · `/privacy` · `/policy`         | `app/terms` 등 (내용: `lib/document.ts`)        | O               |
| 문의하기 (등록문의) | `/contact` | `app/contact/page.tsx` (문구: `lib/contact.ts`) | O |
| 문의사항 · 불편신고 · 수정요청 | `/contact/inquiry` · `/contact/complaint` · `/contact/correction` | `app/contact/inquiry` 등 | O |
| 주소 좌표 변환 | `/geocoder` | `app/geocoder/page.tsx` (네이버 지오코딩: `app/geocoder/actions.ts`) | O |
| 링크 모음 (SNS 프로필용) | `/link` | `app/link/page.tsx` (헤더·푸터 없음) | **X (noindex)** |
| 검색                                   | `/marathon/search?q=`                     | `app/marathon/search/page.tsx`                  | **X (noindex)** |
| 마이페이지 (회원 전용) | `/mypage` · `/mypage/contacts` · `/mypage/newsletter` · `/mypage/withdrawal` | `app/mypage` | **X (noindex)** |
| 관리자 페이지 (관리자 전용) | `/admin` · `/admin/contacts` · `/admin/members` · `/admin/newsletter` · `/admin/marathons` · `/admin/alerts` | `app/admin` | **X (noindex)** |
| 뉴스레터 구독 취소 | `/unsubscribe?id=` | `app/unsubscribe/page.tsx` | **X (noindex)** |

### 규칙

- **필터는 쿼리(`?status=open`)가 아니라 경로(`/marathon/open`)로 나눕니다.** 검색엔진은 쿼리 주소를 같은 페이지의 변형으로 보고 하나로 합쳐버리는 경우가 많아요.
- **월별 페이지는 `/marathon/month/` 아래에 둡니다.** `/marathon/2026/12`처럼 쓰면 대회 상세(`/marathon/[slug]`)와 충돌해서 빌드 에러가 나요.
- **대회 slug에 예약어를 쓰지 않습니다.** `open`, `upcoming`, `tba`, `closed`, `month`, `search`는 고정 주소라서 slug로 쓸 수 없어요. slug는 `대회이름-연도` 형식으로 만들어요. (예: `gyeongju-cherry-marathon-2026`)
- **주소는 영어 소문자와 하이픈(`-`)만 씁니다.** 한글 주소는 공유할 때 `%EC%A0%91...`처럼 깨져 보여요.
- **페이지마다 title, description, canonical을 따로 지정합니다.** canonical은 루트 `layout.tsx`에 넣지 않아요. 넣으면 모든 페이지가 홈을 가리키게 돼요.
- **검색 결과 페이지는 `robots: { index: false }`로 색인을 막습니다.** 검색어마다 비슷한 페이지가 끝없이 색인되면 사이트 품질 평가가 떨어져요.
- 메뉴 링크는 `lib/navigation.ts`에서 관리합니다.

### 월별 페이지 규칙 (`/marathon/month/2026-10`)

| 그 달의 대회 수 | 처리                                  | 이유                                                                                           |
| --------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 0개             | **404** (페이지 없음)                 | 빈 페이지는 만들지 않아요.                                                                     |
| 1~4개           | 페이지는 보여주되 **noindex, follow** | 내용이 빈약한 페이지(thin content)가 많으면 사이트 전체 평가가 떨어져요. 링크는 따라가게 둬요. |
| 5개 이상        | **색인**                              | 데이터가 채워지면 자동으로 색인돼요.                                                           |

- 기준 숫자는 `lib/marathons.ts`의 `MONTH_INDEX_MIN_COUNT`(현재 `5`)에서 바꿔요.
- **종목은 마라톤 + 트레일러닝만** 보여줘요. 자전거, 철인3종, 하이록스 등은 제외해요. 설정은 `lib/marathons.ts`의 `RUNNING_TYPES`에 있어요.
- **소개 문구는 데이터로 자동 생성해요.** 총 대회 수, 종목 수, 지역 상위 3곳, 해외 대회 수, 가장 붐비는 날이 들어가요. 같은 틀이어도 페이지마다 내용이 달라져서 중복 페이지로 보이지 않아요.
- **지난 달 페이지도 지우지 않아요.** "작년 10월 마라톤" 같은 검색이 있고, 다음 해 일정을 예상하는 데도 쓰여요.
- 페이지마다 이전·다음 달 링크와 전체 월 바로가기를 넣어서, 모든 월별 페이지가 서로 연결되게 해요.

### 404 처리 (중요)

- 이 프로젝트는 **Cache Components**를 쓰기 때문에, 페이지 안에서 `notFound()`를 호출하면 응답 상태가 이미 **200**으로 나간 뒤예요. 검색엔진은 이걸 **"소프트 404"**로 분류해요.
- 그래서 **동적 주소는 `proxy.ts`에서 먼저 검사해서 진짜 404를 돌려줘요.** 지금은 `/marathon/month/*`만 검사하고 있어요.
- 대회 상세(`/marathon/[slug]`) 등 동적 페이지를 새로 만들면 `proxy.ts`에도 검사를 추가해야 해요.

### sitemap · robots · 특수 페이지

- **`app/sitemap.ts`**: 색인하는 페이지만 넣어요. (고정 페이지 + 대회 5개 이상인 월별 페이지 + 모든 대회 상세 + 포스터 이미지)
  배포 후 구글 서치콘솔 · 네이버 서치어드바이저에 `https://runzoa.com/sitemap.xml`을 제출하세요.
- **`app/robots.ts`**: 모두 허용하고 사이트맵 위치를 알려줘요. 검색 결과 페이지는 robots.txt로 막지 않고 페이지의 `noindex`로 처리해요.
- **`app/not-found.tsx`**: 404 페이지 (검색창 + 주요 페이지 링크). Next.js가 자동으로 `noindex`를 넣어요.
- **`app/error.tsx`**: 오류 페이지 (`retry()`로 다시 시도).
- **⚠️ `loading.tsx`를 `app/` 루트에 두지 않습니다.** 루트에 두면 모든 페이지의 본문이 "로딩 화면 → 숨겨둔 본문으로 바꿔치기" 구조가 되어 SEO에 불리해요. 로딩 화면은 요청 때 만드는 `app/marathon/search/loading.tsx`에만 있어요.

## 로그인 (구글 · 카카오 · 네이버)

기존 사이트와 같은 Supabase 프로젝트를 써서, 기존 회원이 그대로 로그인할 수 있어요.

| 역할                | 파일                                                                      |
| ------------------- | ------------------------------------------------------------------------- |
| 로그인 창           | `components/dialog/dialog-login.tsx`                                      |
| 모든 팝업의 공통 모양 | `components/dialog/dialog-layout.tsx` (얼굴 그림은 `dialog-face.tsx`) |
| 로그인 상태 (헤더)  | `components/auth/auth-provider.tsx`, `components/auth/header-account.tsx` |
| 로그인 결과 알림    | `components/auth/auth-status-toast.tsx`                                   |
| 구글 · 카카오 콜백  | `app/auth/callback/google`, `app/auth/callback/kakao`                     |
| 네이버 시작 · 콜백  | `app/auth/naver/start`, `app/auth/callback/naver`                         |
| 로그인 후 공통 처리 | `lib/auth/complete-login.ts` (탈퇴 확인, 방문 횟수)                       |
| 회원가입 메일 (처음 한 번) | `lib/email/member-emails.ts` (관리자 알림은 `APP_EMAIL`로, 환영 메일은 회원에게 · `RESEND_API_KEY` 필요) |

- **로그인 상태는 브라우저에서만 읽어요.** layout이나 공개 페이지에서 서버용 Supabase(`lib/supabase/server.ts`)를 쓰면 정적 페이지가 깨져요.
- **서버에서 로그인 상태를 읽는 페이지(마이페이지 등)를 만들 때는** `proxy.ts`에 세션 갱신을 추가해야 해요. 지금은 브라우저가 갱신해요.
- **새 주소에 배포하면 콜백 주소를 등록해야 해요.**
  - Supabase → Authentication → URL Configuration → Redirect URLs: `https://주소/auth/callback/**`
  - 네이버 개발자센터 → Callback URL: `https://주소/auth/callback/naver`
- **필요한 환경 변수:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`

## 톡캘린더에 추가

메인의 초록 배너에서 톡캘린더를 연결해요. 대회를 추가하는 버튼은 목록에서 뺐고, 대회 상세 페이지에 넣을 예정이에요. (버튼 · 추가 창 · 서버 코드는 그대로 남아 있어요)

| 역할 | 파일 |
|---|---|
| 메인 배너 | `components/main/main-calendar.tsx` |
| 추가 버튼 · 연결 상태 | `components/calendar/` |
| 연결 창 · 추가 확인 창 | `components/dialog/dialog-kakao-calendar.tsx`, `components/dialog/dialog-calendar-add.tsx` |
| 연결 시작 · 콜백 | `app/auth/kakao-calendar/start`, `app/auth/callback/kakao-calendar` |
| 상태 조회 · 일정 추가 · 연결 해제 | `app/kakao-calendar/route.ts` |
| 일정 내용 (제목 · 시각 · 알림) | `lib/kakao/event.ts` |

- **런조아 로그인과 톡캘린더 연결은 별개예요.** 구글·네이버로 로그인한 회원도 계정이 바뀌지 않고 연결할 수 있어요.
- **카카오 콘솔 설정:** 추가 기능 신청(톡캘린더 승인) · 동의항목 `talk_calendar` · REST API 키의 리다이렉트 URI `https://주소/auth/callback/kakao-calendar`
- **필요한 환경 변수:** `KAKAO_CLIENT_ID`(REST API 키), `KAKAO_CLIENT_SECRET`
- **필요한 테이블:** `sql/supabase-kakao-connections.sql`, `sql/supabase-calendar-events.sql`

## 마이페이지 (`/mypage`)

로그인하면 오른쪽 메뉴의 개인정보처리방침 아래에 나와요. 왼쪽 목록(내 정보 · 문의 내역 · 뉴스레터 · 회원 탈퇴)을 누르면 오른쪽 내용이 바뀌어요. 페이지 틀은 정적이고, 회원 정보는 브라우저에서 `/mypage/data`로 한 번만 불러와요.

| 역할 | 파일 |
| --- | --- |
| 왼쪽 목록 메뉴 | `components/mypage/mypage-shell.tsx`의 `MENU` |
| 공통 틀 · 로그인 확인 (관리자 페이지와 같이 써요) | `components/member/` |
| 오른쪽 내용 | `components/mypage/mypage-*.tsx` |
| 본인 데이터 조회 | `app/mypage/data/route.ts` |
| 회원 탈퇴 · 구독 취소 | `app/mypage/actions.ts` |

- **회원 탈퇴**는 데이터를 지우지 않고 `profiles.is_deleted`를 `true`로 바꿔요. 같은 계정으로는 다시 로그인할 수 없어요.

## 관리자 페이지 (`/admin`)

마이페이지와 같은 구성이에요. `profiles.role`이 `admin`인 회원에게만 오른쪽 메뉴의 마이페이지 밑에 나와요.

| 메뉴 | 할 수 있는 일 |
| --- | --- |
| 대시보드 | 문의·회원·구독자·대회 숫자, 답변이 필요한 문의, 최근 가입·구독 |
| 문의 관리 | 검색, 답변(문의한 분에게 메일 발송), 처리 상태 변경, 삭제 |
| 회원 관리 | 검색, 가입 정보 확인 |
| 뉴스레터 | 검색, 구독 취소(처리 결과 메일 발송), 삭제 |
| 대회 목록 | 검색, 접수 상태 확인 (대회 정보는 `data/marathons_연도.json`에서 고쳐요) |
| 토스 알림 | 토스 미니앱 접수 알림의 대회별 신청자 수와 전날·당일 발송 수 (이름·연락처는 저장하지 않아요) |

| 역할 | 파일 |
| --- | --- |
| 왼쪽 목록 메뉴 | `components/admin/admin-shell.tsx`의 `MENU` |
| 오른쪽 내용 | `components/admin/admin-*.tsx` (검색·필터·페이지 이동은 `admin-list.tsx`) |
| 조회 | `app/admin/data` → `lib/admin-data.ts` |
| 답변 · 취소 · 삭제 | `app/admin/actions.ts` |
| 관리자 확인 | `lib/auth/admin.ts`의 `checkAdmin()` |

- 관리자 데이터를 읽거나 바꾸는 서버 코드는 **맨 먼저 `checkAdmin()`을 불러야 해요.** 메뉴를 숨기는 것만으로는 보호되지 않아요.
- 구독을 취소한 사람을 관리자가 다시 `구독중`으로 바꾸는 기능은 없어요. 본인이 다시 동의해야 해요.

## 문의하기 (`/contact`)

입력값 검사 → Supabase `contacts` 테이블에 저장(`submit_contact` 함수) → 메일 2통 발송(관리자 알림, 작성자 접수 확인) 순서로 처리해요. 로그인하지 않아도 보낼 수 있어요.

| 역할 | 파일 |
| --- | --- |
| 유형별 문구 | `lib/contact.ts` (`label`은 DB에 저장되는 값이라 바꾸지 않아요) |
| 화면 · 입력 폼 | `components/contact/` |
| 접수 완료 창 | `components/dialog/dialog-contact-success.tsx` |
| 접수 처리 | `app/contact/actions.ts` |
| 입력값 검사 | `lib/validation.ts` |
| 메일 내용 | `lib/email/contact-emails.ts` |

- **받는 메일 주소**는 `lib/constants.ts`의 `APP_EMAIL`이에요. 관리자 알림 메일에 답장하면 작성자에게 바로 가요.
- **필요한 환경 변수:** `RESEND_API_KEY` (선택: `RESEND_FROM_EMAIL`, 기본값 `noreply@runzoa.com`). 없으면 문의는 저장되지만 메일이 가지 않아요.

## 뉴스레터 구독 (메인 맨 아래 · 대회 상세)

입력값 검사 → Supabase `newsletters` 테이블에 저장(`subscribe_newsletter` 함수) → 메일 2통 발송(관리자 알림은 `APP_EMAIL`로, 수신동의 처리 결과는 구독자에게) 순서로 처리해요.

| 역할 | 파일 |
| --- | --- |
| 메인 섹션 | `components/main/main-newsletter.tsx` |
| 대회 상세 카드 | `components/detail/detail-registration.tsx` (런조아 소식) |
| 구독 창을 여는 버튼 (누를 때 창을 불러와요) | `components/newsletter/newsletter-button.tsx` |
| 구독 버튼 · 구독 상태 문구 | `components/newsletter/newsletter-subscribe.tsx` (상태 조회는 `app/newsletter-status`) |
| 구독 창 (1단계 정보 → 2단계 동의) · 구독 취소 창 | `components/dialog/dialog-newsletter.tsx`, `components/dialog/dialog-unsubscribe.tsx` |
| 접수 처리 | `components/newsletter/` |
| 선택지 · 입력값 검사 | `lib/newsletter.ts` (선택지는 DB에 저장되는 값이라 바꾸지 않아요) |
| 메일 내용 | `lib/email/newsletter-emails.ts` |

- **동의:** 개인정보 수집·이용 동의와 광고성 정보 수신동의(이메일)를 따로 받아요. 법에서 정한 방식이라 하나로 합치거나 미리 체크해 두면 안 돼요.
- **구독자에게 가는 메일:** 수신동의 처리 결과 안내라서 홍보 문구나 사이트로 가는 버튼을 넣지 않아요.
- **구독 취소 (회원):** 마이페이지 → 뉴스레터 → 구독 취소. 행을 지우지 않고 `newsletters`의 `status`를 `구독취소`로, `unsubscribed_at`을 취소 시각으로 바꿔요. 다시 구독하면 같은 행이 `구독중`으로 돌아와요.
- **구독 취소 (메일 링크):** `/unsubscribe?id=구독자 고유번호`에서 버튼을 누르면 로그인 없이 취소돼요. 링크만 열어서는 취소되지 않아요.
- **구독 취소 (메일 앱 버튼):** 지메일 등의 "구독 취소" 버튼은 `/unsubscribe/one-click`을 불러요. 결과 화면이 없어서 처리 결과를 메일로 보내요.
- **자동 삭제:** 구독을 취소한 지 1년이 지난 정보는 매일 새벽 3시에 DB에서 지워요. Supabase SQL Editor에서 `sql/supabase-newsletter-cleanup.sql`을 **한 번 실행해야** 작동해요. 기간을 바꾸면 개인정보처리방침과 구독 창의 문구도 같이 바꿔요.

### 뉴스레터를 보낼 때 지킬 것

기준: KISA 「불법스팸 방지를 위한 정보통신망법 안내서」 (2026년 11월, KISA-GD-2026-0019). 개정될 수 있으니 [불법스팸대응센터](https://spam.kisa.or.kr) 자료실에서 최신판을 확인해요.

- `newsletters`의 `status`가 `구독중`인 사람에게만 보내요.
- 제목은 `(광고)`로 시작해요. `(광 고)`, `(AD)`처럼 바꿔 쓰면 안 돼요.
- 본문에 보내는 곳의 이름·이메일·전화번호·**주소**를 글자로 넣어요. (이미지 안에 넣으면 안 돼요) ⚠️ 주소는 아직 정하지 않았어요. 첫 발송 전에 꼭 정해요.
- 구독 취소 링크를 한글과 영문으로 넣어요. → `lib/email/unsubscribe.ts`의 `unsubscribeLink`(본문)와 `unsubscribeHeaders`(메일 앱 버튼)
- 구독·구독 취소의 처리 결과를 14일 안에 알려요. 보낸 곳, 내용, 날짜, 결과를 쓰고 광고는 넣지 않아요.
- 동의받은 날부터 2년마다 "수신에 동의한 상태"라는 것을 안내해요. (보낸 곳, 동의한 날짜, 유지·철회 방법)

## 지난 대회 후기 (`data/reviews.json`)

대회 상세 페이지의 "지난 대회 후기" 섹션 데이터예요. 대회 **시리즈 단위**로 저장해서, 해가 바뀌어도 후기가 다음 회차 페이지로 이어져요.

```json
[
  {
    "series": "changnyeong-bugok-hot-spring-marathon", // 시리즈 이름 (영어, 자유)
    "races": ["changnyeong-bugok-hot-spring-marathon-2027"], // 후기를 보여줄 대회 slug (새 회차가 생기면 추가)
    "searchKeyword": "창녕부곡온천 마라톤 후기", // "네이버 블로그 후기 더 보기" 검색어
    "reviews": [
      {
        "edition": "제20회",
        "year": 2026,
        "summary": "한두 문장 요약 (비어 있으면 화면에 안 나와요)",
        "good": ["좋았던 점"],
        "bad": ["아쉬운 점"],
        "tips": ["참가 팁"],
        "sources": [{ "title": "참고한 글 제목", "url": "https://..." }]
      }
    ]
  }
]
```

- **후기는 직접 정리한 문장으로 써요.** 블로그·카페 글을 그대로 복사하면 저작권 문제가 있고, 검색엔진이 중복 콘텐츠로 봐서 오히려 손해예요. 참고한 글은 `sources`에 링크로 남겨요.
- 사실과 다른 후기를 쓰지 않아요. 별점·리뷰 구조화 데이터도 넣지 않아요. (사용자가 직접 쓴 후기가 아니면 Google 정책 위반)
- `good` / `bad` / `tips` 중 빈 칸은 화면에 나오지 않아요.

## 토스 미니앱 접수 알림

토스 미니앱(`runzoa-app`)에서 신청한 대회의 접수 전날과 당일에 토스 푸시를 보내요.

| 역할 | 파일 |
| --- | --- |
| 신청 · 취소 (미니앱이 불러요) | `app/toss/registration-alerts/route.ts` |
| 발송 (예약 작업이 불러요) | `app/toss/send-alerts/[kind]/route.ts`, 시간은 `vercel.json` (UTC 기준) |
| 대상 대회 찾기 · 저장 · 삭제 | `lib/toss/registration-alerts.ts` |
| 토스 서버 API · 인증서 | `lib/toss/api.ts` |
| 테이블 | `sql/supabase-toss-alerts.sql` (SQL Editor에서 한 번 실행) |

- **필요한 환경 변수:** `TOSS_MTLS_CERT`, `TOSS_MTLS_KEY`(인증서 파일을 base64 한 줄로 바꾼 값), `CRON_SECRET`(16자 이상의 임의 문자열)
- **⚠️ 인증서는 2027년 12월 29일에 만료돼요.** 그 전에 앱인토스 콘솔에서 다시 발급해 환경 변수를 바꿔요. 인증서 파일은 git에 올리지 않아요.
- 접수일은 보낼 때마다 `data/marathons_연도.json`에서 확인해요. 일정이 바뀌면 배포만 하면 돼요.
- 문구는 앱인토스 콘솔의 푸시알림에서 관리해요. 새로 만들면 `lib/toss/registration-alerts.ts`의 발송 코드를 바꿔요.

## 글꼴

한글 글꼴은 한 개가 300KB가 넘어서, 글자 묶음별로 나눠 두고 화면에 나온 글자만 받아요.

| 역할 | 파일 |
| --- | --- |
| 원본 글꼴 | `assets/fonts` |
| 나눈 글꼴 · CSS (자동으로 만들어져요) | `public/fonts`, `app/fonts.css`, `lib/font-files.ts` |
| 나누는 스크립트 | `scripts/split-fonts.py` |
| 글꼴 클래스 (`nanum-bold` 등) | `app/globals.css` |

- **굵기를 추가할 때:** 원본을 `assets/fonts`에 넣고, 스크립트의 `FONTS`와 `app/globals.css`의 클래스에 한 줄씩 추가한 뒤 `python3 scripts/split-fonts.py`를 실행해요.
- **대회를 추가할 때는 실행하지 않아도 돼요.** 새 글자는 나머지 묶음에서 자동으로 받아요.
