import type { Closing } from './crossing-closing';
import {
  locoBus,
  locoOutput,
  setBusVolume,
  type LocoOutput,
} from './loco-output';
import { runningContext } from './sound-context';
import { placeSound, type Ears } from './sound-ears';
import { soundVolume } from './sound-level';
import { playTake } from './sound-takes';

type Bell = { output: LocoOutput; next: number; blows: number };

const BLOW_GAPS = [0.25, 0.45];
const LOOKAHEAD = 0.12;
const LEAD = 0.03;
const LEVEL = 0.4;
const RING_OUT_MS = 3000;

const bells = new Map<number, Bell>();

function silence(id: number, { output }: Bell) {
  bells.delete(id);
  window.setTimeout(output.release, RING_OUT_MS);
}

export function ringCrossings(closing: Closing[], ears: Ears | null) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus) return;
  const audible = ears && soundVolume('loco') ? closing : [];
  for (const [id, bell] of bells)
    if (!audible.some((c) => c.id === id)) silence(id, bell);
  if (!ears || !audible.length) return;
  setBusVolume(bus);
  for (const { id, at } of audible) {
    const placement = placeSound(ears, at);
    const bell = bells.get(id) ?? {
      output: locoOutput(bus),
      next: 0,
      blows: 0,
    };
    bells.set(id, bell);
    bell.output.place({ ...placement, gain: placement.gain * LEVEL });
    if (bell.next > ctx.currentTime + LOOKAHEAD) continue;
    const start = Math.max(bell.next, ctx.currentTime + LEAD);
    const blow = bell.blows++ % BLOW_GAPS.length;
    playTake({ ctx, out: bell.output.whistle }, 'crossingBell', start, blow);
    bell.next = start + BLOW_GAPS[blow];
  }
}
