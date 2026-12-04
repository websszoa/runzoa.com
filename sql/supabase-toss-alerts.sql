-- 토스 미니앱의 대회 접수 알림 신청 (Supabase SQL Editor에서 한 번 실행)
-- 이름·연락처 없이 토스 익명 키와 신청한 대회만 저장한다.
CREATE TABLE IF NOT EXISTS public.toss_registration_alerts (
  anon_key TEXT NOT NULL,
  race_slug TEXT NOT NULL,
  -- 어느 접수일에 대한 알림을 보냈는지 기록한다. (중복 발송 방지, 접수일이 바뀌면 다시 발송)
  tomorrow_sent_for DATE,
  today_sent_for DATE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (anon_key, race_slug)
);

CREATE INDEX IF NOT EXISTS toss_registration_alerts_race_slug_idx
  ON public.toss_registration_alerts (race_slug);

-- 서버 전용 테이블: 브라우저에서는 읽거나 쓸 수 없다.
ALTER TABLE public.toss_registration_alerts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.toss_registration_alerts FROM PUBLIC;
REVOKE ALL ON TABLE public.toss_registration_alerts FROM anon;
REVOKE ALL ON TABLE public.toss_registration_alerts FROM authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.toss_registration_alerts
  TO service_role;
