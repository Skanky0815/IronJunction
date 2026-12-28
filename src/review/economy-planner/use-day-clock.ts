import { useEffect, useState } from 'react';
import { DAY_END, DAY_START } from './day';

const TICK_MS = 100;
const HOURS_PER_TICK = 0.2;

export function useDayClock() {
  const [hour, setHour] = useState(DAY_END);
  const [playing, setPlaying] = useState(false);
  const running = playing && hour < DAY_END;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setHour((h) => Math.min(DAY_END, h + HOURS_PER_TICK)),
      TICK_MS,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  return {
    hour,
    running,
    share: (hour - DAY_START) / (DAY_END - DAY_START),
    seek: (at: number) => {
      setPlaying(false);
      setHour(at);
    },
    toggle: () => {
      setPlaying(!running);
      if (!running && hour >= DAY_END) setHour(DAY_START);
    },
  };
}

export type DayClock = ReturnType<typeof useDayClock>;
