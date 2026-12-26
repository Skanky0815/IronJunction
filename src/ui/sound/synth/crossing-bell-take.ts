import {
  gauss,
  mixLevelled,
  resonate,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
  vibrate,
} from './resonance';
import { inRoom } from './room';

export type Blow = 'back' | 'forth';

const SECONDS = 2.4;
const PITCH = 0.85;
const WINDOW = [0.004, 0.07] as const;
const PARTIALS = [
  [565, 0.5, -26, -26],
  [1128, 0.4, -29, -30],
  [1516.5, 2.2, -4, 0],
  [1518.5, 2.4, -6, -2],
  [2162, 0.12, -24, -26],
  [2771, 1.05, -7, -8],
  [2786, 0.95, -10, -11],
  [4307, 0.62, -7, -11],
  [4327, 0.68, -5, -10],
  [6088, 0.75, -25, -18],
  [6105, 0.85, -23, -16],
  [8106, 0.6, -25, -23],
  [8133, 0.65, -24, -22],
  [10340, 0.4, -34, -34],
] as const;
const HAMMER = {
  counts: [3, 5, 6, 6, 5, 3, 2, 1],
  rings: [0.08, 0.07, 0.05, 0.04, 0.03, 0.02, 0.02, 0.01],
  levels: [-40, -32, -28, -28, -32, -38, -46, -56],
  window: WINDOW,
} as const;

export function crossingBellTake(blow: Blow, seed: number, pitch = PITCH) {
  const random = seededRandom(seed);
  const force = signal(SECONDS * SYNTH_RATE);
  strike(force, { at: 0.003, force: 1, ms: 0.25, rough: 0.1 }, random);
  const out = signal(force.length);
  for (const [frequency, ring, back, forth] of PARTIALS) {
    const level = (blow === 'back' ? back : forth) + 0.8 * gauss(random);
    mixLevelled(
      out,
      resonate(force, [[frequency * pitch, ring, 1]]),
      level,
      WINDOW,
    );
  }
  const knock = vibrate(force, HAMMER, random);
  for (let i = 0; i < out.length; i++) out[i] += knock[i];
  return inRoom(out, { wet: 0.2, seconds: 1.2 }, random);
}
