-- 네이버 공유 캘린더 (런조아 전용 네이버 계정의 공유 캘린더 2개에 접수 시작일 · 대회일을 자동으로 넣어요)
-- Supabase SQL Editor에서 한 번 실행하세요. 둘 다 서버 전용 테이블이에요.

-- 1) 연결한 전용 계정의 토큰 (한 줄만 저장해요)
CREATE TABLE IF NOT EXISTS public.naver_shared_calendar (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  naver_id TEXT NOT NULL,
  naver_email TEXT,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  last_synced_at TIMESTAMPTZ,
  calendar_id TEXT, -- 접수 캘린더 ID (관리자 화면에서 입력)
  race_calendar_id TEXT, -- 대회 캘린더 ID (관리자 화면에서 입력)
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 이미 테이블을 만들었다면 이 줄들만 실행해도 돼요.
ALTER TABLE public.naver_shared_calendar ADD COLUMN IF NOT EXISTS calendar_id TEXT;
ALTER TABLE public.naver_shared_calendar ADD COLUMN IF NOT EXISTS race_calendar_id TEXT;

-- 2) 캘린더에 넣은 일정 (같은 종류·같은 대회·같은 날짜는 한 번만 넣어요)
--    날짜가 바뀌면 새 날짜로 한 번 더 들어가요. (예전 날짜 일정은 네이버 캘린더에서 지워 주세요)
CREATE TABLE IF NOT EXISTS public.naver_shared_calendar_events (
  kind TEXT NOT NULL DEFAULT 'registration' CHECK (kind IN ('registration', 'race')),
  race_slug TEXT NOT NULL,
  start_date DATE NOT NULL,
  ical_uid TEXT NOT NULL,
  -- added: 추가 완료 · uncertain: 응답을 못 받아서 다시 넣지 않음 (네이버 캘린더에서 확인 필요)
  status TEXT NOT NULL DEFAULT 'added' CHECK (status IN ('added', 'uncertain')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (kind, race_slug, start_date)
);

-- 이미 테이블을 만들었다면 이 줄들만 실행해도 돼요. (종류 칸 추가 + 기본 키에 종류 포함)
ALTER TABLE public.naver_shared_calendar_events
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'registration'
  CHECK (kind IN ('registration', 'race'));
ALTER TABLE public.naver_shared_calendar_events
  DROP CONSTRAINT IF EXISTS naver_shared_calendar_events_pkey;
ALTER TABLE public.naver_shared_calendar_events
  ADD PRIMARY KEY (kind, race_slug, start_date);

ALTER TABLE public.naver_shared_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.naver_shared_calendar_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.naver_shared_calendar FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.naver_shared_calendar_events FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.naver_shared_calendar TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.naver_shared_calendar_events TO service_role;
