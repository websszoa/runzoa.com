-- 토스 미니앱 접수 알림 발송 통계 (Supabase SQL Editor에서 한 번 실행)
-- 신청 정보(toss_registration_alerts)는 접수가 끝나면 지워지지만, 여기에는 날짜별 발송 수가 계속 남는다.
-- 광고 안내 페이지(/advertise)의 "토스 알림 누적 발송"이 이 테이블을 합산해서 보여준다.
CREATE TABLE IF NOT EXISTS public.toss_alert_stats (
  sent_on DATE PRIMARY KEY,                 -- 보낸 날 (한국 날짜)
  tomorrow_sent INTEGER NOT NULL DEFAULT 0, -- 접수 전날 알림
  today_sent INTEGER NOT NULL DEFAULT 0,    -- 접수 당일 알림
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 발송이 끝날 때마다 그날 숫자에 더한다. (같은 날 여러 번 실행돼도 안전하게 더해진다)
CREATE OR REPLACE FUNCTION public.add_toss_alert_stats(p_sent_on DATE, p_kind TEXT, p_count INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF p_count <= 0 THEN
    RETURN;
  END IF;

  INSERT INTO public.toss_alert_stats (sent_on, tomorrow_sent, today_sent)
  VALUES (
    p_sent_on,
    CASE WHEN p_kind = 'tomorrow' THEN p_count ELSE 0 END,
    CASE WHEN p_kind = 'today' THEN p_count ELSE 0 END
  )
  ON CONFLICT (sent_on) DO UPDATE SET
    tomorrow_sent = public.toss_alert_stats.tomorrow_sent + EXCLUDED.tomorrow_sent,
    today_sent = public.toss_alert_stats.today_sent + EXCLUDED.today_sent,
    updated_at = NOW();
END;
$$;

-- 서버 전용: 브라우저에서는 읽거나 쓸 수 없다.
ALTER TABLE public.toss_alert_stats ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.toss_alert_stats FROM PUBLIC;
REVOKE ALL ON TABLE public.toss_alert_stats FROM anon;
REVOKE ALL ON TABLE public.toss_alert_stats FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.toss_alert_stats TO service_role;

REVOKE ALL ON FUNCTION public.add_toss_alert_stats(DATE, TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.add_toss_alert_stats(DATE, TEXT, INTEGER) FROM anon;
REVOKE ALL ON FUNCTION public.add_toss_alert_stats(DATE, TEXT, INTEGER) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.add_toss_alert_stats(DATE, TEXT, INTEGER) TO service_role;
