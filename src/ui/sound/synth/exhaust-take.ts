import {
  fromDecibel,
  gauss,
  seededRandom,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { drift, hiss } from './steam-noise';

export type ExhaustKind = 'goods' | 'express' | 'tank';
type Exhaust = {
  pitch: number;
  pace: number;
  bright: number;
  unevenness: number;
  crackle: number;
  gain: number;
};
type Phase = { lag: number; rise: number; hold: number; decay: number };
type Band = readonly [
  frequency: number,
  q: number,
  level: number,
  phase: Phase,
];

const BOOM: Phase = { lag: 0.03, rise: 0.045, hold: 0.045, decay: 0.036 };
const ROAR: Phase = { lag: 0.015, rise: 0.045, hold: 0.045, decay: 0.034 };
const TEAR: Phase = { lag: 0, rise: 0.035, hold: 0.045, decay: 0.034 };
const BANDS: readonly Band[] = [
  [75, 1.1, -26, BOOM],
  [165, 1.1, -10, BOOM],
  [300, 1.1, -21, BOOM],
  [680, 0.9, -25, ROAR],
  [1400, 0.9, -26, ROAR],
  [2800, 0.9, -26, TEAR],
  [5600, 0.9, -25, TEAR],
  [10500, 1, -29, TEAR],
];
const BRIGHT_FROM = 3;
const FLUTTER_LOW = 0.35;
const SIDES = [0, 0.6, 0.2, 1];
const BEATS_PER_TEMPO = 8;
const BEAT_GAPS = [0.6, 0.18];
const FULL_BEAT_GAP = 0.5;
const SHORTEST_BEAT = 0.4;
const BEAT_SECONDS = 0.45;
const SEED = 11;

const EXHAUSTS: Record<ExhaustKind, Exhaust> = {
  goods: {
    pitch: 0.82,
    pace: 1.1,
    bright: -4,
    unevenness: 0.18,
    crackle: 0.35,
    gain: 0.7,
  },
  express: {
    pitch: 1,
    pace: 1,
    bright: 0,
    unevenness: 0.1,
    crackle: 0.4,
    gain: 0.7,
  },
  tank: {
    pitch: 1.4,
    pace: 0.75,
    bright: 1,
    unevenness: 0.25,
    crackle: 0.5,
    gain: 0.7,
  },
};

function pressure({ lag, rise, hold, decay }: Phase, t: number) {
  if (t < lag) return 0;
  if (t < lag + rise) return Math.sin((Math.PI / 2) * ((t - lag) / rise)) ** 2;
  return Math.exp(-Math.max(0, t - lag - rise - hold) / decay);
}

const stretched = (phase: Phase, by: number): Phase => ({
  lag: phase.lag * by,
  rise: phase.rise * by,
  hold: phase.hold * by,
  decay: phase.decay * by,
});

function escapingSteam(
  exhaust: Exhaust,
  { pace, load }: { pace: number; load: number },
  random: Random,
) {
  const length = Math.round(BEAT_SECONDS * pace * SYNTH_RATE);
  const out = signal(length);
  const flutter = drift(length, 60, random);
  BANDS.forEach(([frequency, q, level, phase], band) => {
    const high = band >= BRIGHT_FROM;
    const tuned = high ? frequency : frequency * exhaust.pitch;
    const noise = hiss(length, { frequency: tuned, q }, random);
    const shape = stretched(phase, pace * (0.92 + 0.16 * random()));
    const rough = exhaust.crackle * (high ? 1 : FLUTTER_LOW);
    const gain = load * fromDecibel(level + (high ? exhaust.bright : 0));
    for (let i = 0; i < length; i++) {
      const uneven = Math.max(0.2, 1 + rough * flutter[i]);
      out[i] += noise[i] * gain * uneven * pressure(shape, i / SYNTH_RATE);
    }
  });
  return out;
}

function fadedTo(gain: number, out: Signal) {
  const fade = 0.02 * SYNTH_RATE;
  return Float32Array.from(
    out,
    (value, i) => value * gain * Math.min(1, (out.length - 1 - i) / fade),
  );
}

function beatTake(exhaust: Exhaust, index: number, random: Random) {
  const gap = BEAT_GAPS[Math.floor(index / BEATS_PER_TEMPO)];
  const pace =
    exhaust.pace * Math.max(SHORTEST_BEAT, Math.min(1, gap / FULL_BEAT_GAP));
  const side = 1 - exhaust.unevenness * SIDES[index % SIDES.length];
  const load = side * (1 + 0.08 * gauss(random));
  return fadedTo(exhaust.gain, escapingSteam(exhaust, { pace, load }, random));
}

export function exhaustTakes(kind: ExhaustKind) {
  const random = seededRandom(SEED);
  return Array.from({ length: BEATS_PER_TEMPO * BEAT_GAPS.length }, (_, i) =>
    beatTake(EXHAUSTS[kind], i, random),
  );
}

export function exhaustTakeIndex(beat: number, gap: number) {
  const quick = gap < 0.35 ? BEATS_PER_TEMPO : 0;
  return quick + (beat % BEATS_PER_TEMPO);
}
