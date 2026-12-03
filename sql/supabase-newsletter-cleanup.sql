-- ============================================
-- 실행 순서: newsletter → newsletter-cleanup
-- 구독을 취소한 지 1년이 지난 뉴스레터 정보를 매일 자동으로 삭제한다.
-- 기간을 바꾸면 개인정보처리방침(lib/document.ts)과 구독 창의 보유 기간도 같이 바꾼다.
-- ============================================

-- 실행 전 확인: 첫 실행 때 삭제될 구독자 수 (이 줄만 따로 실행)
-- SELECT COUNT(*) FROM public.newsletters WHERE status = '구독취소' AND unsubscribed_at < NOW() - INTERVAL '1 year';

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- 같은 이름으로 다시 실행하면 새로 추가되지 않고 기존 작업이 바뀐다.
-- 시간은 UTC 기준: 18시 = 한국 시간 새벽 3시
SELECT cron.schedule(
  'newsletter-cleanup',
  '0 18 * * *',
  $$
    DELETE FROM public.newsletters
    WHERE status = '구독취소'
      AND unsubscribed_at < NOW() - INTERVAL '1 year';
  $$
);

-- 등록 확인: SELECT jobname, schedule, active FROM cron.job;
-- 실행 기록: SELECT status, return_message, start_time FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;
-- 중지:      SELECT cron.unschedule('newsletter-cleanup');
