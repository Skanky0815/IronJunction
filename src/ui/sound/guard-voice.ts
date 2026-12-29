import { locoBus, locoOutput, setBusVolume } from './loco-output';
import { runningContext } from './sound-context';
import type { Placement } from './sound-ears';
import { soundVolume } from './sound-level';
import { playTake } from './sound-takes';

const LEAD = 0.15;
const LEVEL = 0.45;
const RELEASE_MS = 4000;
const BLAST_SECONDS = 0.95;

let blowsUntil = 0;

export const guardBlows = (ctx: AudioContext) =>
  Math.max(0, blowsUntil - ctx.currentTime);

export function playLineSound(
  name: 'guard' | 'couple' | 'uncouple' | 'buffer' | 'impact',
  placement: Placement,
  delay = 0,
) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus || !placement.gain || !soundVolume('loco')) return;
  setBusVolume(bus);
  const output = locoOutput(bus);
  const level = {
    guard: LEVEL,
    couple: 0.8,
    uncouple: 0.8,
    buffer: 0.34,
    impact: 0.68,
  }[name];
  output.place({ ...placement, gain: placement.gain * level });
  playTake(
    { ctx, out: name === 'guard' ? output.whistle : output.steam },
    name,
    ctx.currentTime + LEAD + delay,
  );
  if (name === 'guard') blowsUntil = ctx.currentTime + LEAD + BLAST_SECONDS;
  window.setTimeout(output.release, RELEASE_MS);
}

export const playGuardWhistle = (placement: Placement) =>
  playLineSound('guard', placement);
