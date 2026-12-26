import {
  fromDecibel,
  gauss,
  mix,
  resonate,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { hiss } from './steam-noise';

type Partial = readonly [frequency: number, ring: number, gain: number];
type Knock = { at: number; level: number; ms: number; partials: Partial[] };

const SECONDS = 11.5;
const CYCLE = 1.81;
const CYCLES = 6;
const TURN = 0.8;
const KNOCK_SECONDS = 0.35;
const BRIGHTENING = 700;
const SNAP = { frequency: 3200, q: 0.5 };
const SNAP_SECONDS = 0.011;
const SNAP_LEVEL = 0.32;
const HISS_LEVEL = -12;
const GAIN = 3;
const HISS = [
  [1500, 0.9, -15],
  [2900, 0.9, -10],
  [5600, 0.9, -4],
  [10000, 1, -4],
] as const;
const DULL: Partial[] = [
  [193, 0.06, 1],
  [410, 0.05, 0.75],
  [785, 0.04, 0.8],
  [1307, 0.03, 0.6],
  [2098, 0.025, 0.55],
  [3129, 0.02, 0.25],
];
const CLACK: Partial[] = [
  [217, 0.06, 0.8],
  [492, 0.06, 1],
  [674, 0.05, 0.9],
  [1260, 0.035, 0.7],
  [2400, 0.025, 0.5],
  [4600, 0.015, 0.3],
];
const KNOCKS: Knock[] = [
  { at: 0, level: -19, ms: 0.7, partials: DULL },
  { at: TURN, level: -17, ms: 0.5, partials: CLACK },
  { at: TURN + 0.12, level: -14, ms: 0.5, partials: CLACK },
];

function knock({ level, ms, partials }: Knock, random: Random) {
  const force = signal(KNOCK_SECONDS * SYNTH_RATE);
  strike(force, { at: 0.001, force: 1, ms, rough: 0.4 }, random);
  const tuned = partials.map(
    ([f, ring, gain]) =>
      [
        f * (1 + 0.004 * gauss(random)),
        ring,
        (gain * f) / BRIGHTENING,
      ] as const,
  );
  const out = resonate(force, tuned);
  let peak = 0;
  for (const value of out) peak = Math.max(peak, Math.abs(value));
  const gain = (fromDecibel(level + 9) * (1 + 0.08 * gauss(random))) / peak;
  const snap = hiss(out.length, SNAP, random);
  return out.map((value, i) => {
    const fall = Math.exp(-i / SYNTH_RATE / SNAP_SECONDS);
    return (value + snap[i] * fall * SNAP_LEVEL * peak) * gain;
  });
}

function breath(t: number) {
  if (t < TURN) return 0.28 * Math.min(1, t / 0.03);
  const swell = (t - TURN) / (CYCLE - TURN);
  const closing = Math.min(1, (CYCLE - t) / 0.02);
  return (0.28 + 0.72 * Math.min(1, swell * 1.6)) * closing;
}

function escaping(level: number, random: Random) {
  const out = signal(CYCLE * SYNTH_RATE);
  for (const [frequency, q, part] of HISS) {
    const noise = hiss(out.length, { frequency, q }, random);
    const gain = fromDecibel(part + level - 20);
    for (let i = 0; i < out.length; i++)
      out[i] += noise[i] * gain * breath(i / SYNTH_RATE);
  }
  return out;
}

export function pumpTake(seed: number, steam = HISS_LEVEL): Signal {
  const random = seededRandom(seed);
  const out = signal(SECONDS * SYNTH_RATE);
  for (let cycle = 0; cycle < CYCLES; cycle++) {
    const start = 0.05 + cycle * CYCLE;
    mix(out, escaping(steam, random), start);
    for (const part of KNOCKS)
      mix(
        out,
        knock(part, random),
        start + part.at * (1 + 0.01 * gauss(random)),
      );
  }
  return out.map((value) => value * GAIN);
}
