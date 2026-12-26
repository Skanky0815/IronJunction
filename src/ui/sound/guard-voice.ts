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

export function playGuardWhistle(placement: Placement) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus || !placement.gain || !soundVolume('loco')) return;
  setBusVolume(bus);
  const output = locoOutput(bus);
  output.place({ ...placement, gain: placement.gain * LEVEL });
  playTake({ ctx, out: output.whistle }, 'guard', ctx.currentTime + LEAD);
  blowsUntil = ctx.currentTime + LEAD + BLAST_SECONDS;
  window.setTimeout(output.release, RELEASE_MS);
}
