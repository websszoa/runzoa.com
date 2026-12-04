"use client";

import { useEffect, useState } from "react";

/** 실제로 기다린 시간 "1.4초" (0.1초마다 갱신). 화면낭독기가 계속 읽지 않게 숨겨요. */
export function ElapsedTime({ since }: { since: number }) {
  const [now, setNow] = useState(since);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span aria-hidden="true" className="tabular-nums">
      {formatSeconds(now - since)}
    </span>
  );
}

const formatSeconds = (ms: number) => `${(Math.max(0, ms) / 1000).toFixed(1)}초`;
