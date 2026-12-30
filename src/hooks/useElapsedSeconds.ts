import { useEffect, useState } from 'react';

/** A lightweight ticker for the live quiz timer. */
export function useElapsedSeconds(startedAt: number, active: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [active, startedAt]);

  return Math.max(0, Math.floor((now - startedAt) / 1000));
}
