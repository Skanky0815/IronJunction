import { useEffect } from 'react';
import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';
import type { OfficeTake } from './recorded-office';

export const officeLevels = {
  ledger: 0.31,
  page: 0.17,
  stamp: 0.42,
  pen: 0.19,
  telegraph: 0.16,
  boxClock: 0.055,
} satisfies Record<OfficeTake, number>;

export function useBoxClock(paused: boolean) {
  const volume = paused ? 0 : soundVolume('office');
  const ctx = volume ? runningContext() : null;
  const buffer = ctx && takeBuffer(ctx, 'boxClock');
  useEffect(() => {
    if (!ctx || !buffer) return;
    const source = ctx.createBufferSource();
    const level = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    level.gain.value = 0;
    level.gain.setTargetAtTime(
      volume * officeLevels.boxClock,
      ctx.currentTime,
      0.08,
    );
    source.connect(level).connect(ctx.destination);
    source.start();
    return () => {
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      source.stop(ctx.currentTime + 0.14);
    };
  }, [ctx, buffer, volume]);
}
