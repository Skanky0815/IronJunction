import {
  fromDecibel,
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

const BOOM: Phase = { lag: 0.003, rise: 0.026, hold: 0.058, decay: 0.068 };
const ROAR: Phase = { lag: 0.002, rise: 0.015, hold: 0.054, decay: 0.068 };
const TEAR: Phase = { lag: 0, rise: 0.011, hold: 0.045, decay: 0.06 };
const BANDS: readonly Band[] = [
  [92, 2, -22, BOOM],
  [182, 3.4, -13, BOOM],
  [302, 1.6, -21, BOOM],
  [680, 1.4, -20, ROAR],
  [1480, 1.2, -22, ROAR],
  [2950, 1.1, -22, TEAR],
  [5900, 1.3, -18, TEAR],
  [8600, 1.3, -22, TEAR],
];
const BRIGHT_FROM = 3;
const FLUTTER_LOW = 0.42;
const SIDES = [0, 0.6, 0.2, 1];
const JET_DB = [2, -1.5, 1, -2];
export const BEATS_PER_TEMPO = 8;
export const BEAT_GAPS = [0.6, 0.4, 0.26, 0.16];
const FULL_BEAT_GAP = 0.54;
const SHORTEST_BEAT = 0.34;
const BEAT_SECONDS = 0.48;
const SEED = 11;

const EXHAUSTS: Record<ExhaustKind, Exhaust> = {
  goods: {
    pitch: 0.82,
    pace: 1.1,
    bright: -4,
    unevenness: 0.18,
    crackle: 0.38,
    gain: 0.63,
  },
  express: {
    pitch: 1,
    pace: 1,
    bright: 0,
    unevenness: 0.1,
    crackle: 0.36,
    gain: 0.63,
  },
  tank: {
    pitch: 1.4,
    pace: 0.75,
    bright: 1,
    unevenness: 0.25,
    crackle: 0.44,
    gain: 0.6,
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
  const flutter = drift(length, 48, random);
  const surge = drift(length, 13, random);
  BANDS.forEach(([frequency, q, level, phase], band) => {
    const high = band >= BRIGHT_FROM;
    const tuned = high ? frequency : frequency * exhaust.pitch;
    const noise = hiss(length, { frequency: tuned, q }, random);
    const shape = stretched(phase, pace * (0.92 + 0.16 * random()));
    const rough = exhaust.crackle * (high ? 1 : FLUTTER_LOW);
    const gain = load * fromDecibel(level + (high ? exhaust.bright : 0));
    let uneven = 1;
    for (let i = 0; i < length; i++) {
      const flow = 1 + rough * (flutter[i] + 0.65 * surge[i]);
      uneven += 0.008 * (Math.max(0.2, flow) - uneven);
      out[i] += noise[i] * gain * uneven * pressure(shape, i / SYNTH_RATE);
    }
  });
  return out;
}

function pressurePulse(
  out: Signal,
  pitch: number,
  pace: number,
  load: number,
  random: Random,
) {
  const scale = Math.sqrt(pace);
  const length = Math.min(out.length, Math.ceil(0.22 * scale * SYNTH_RATE));
  const body = hiss(
    length,
    { frequency: 105 * Math.sqrt(pitch), q: 1.5 },
    random,
  );
  const stack = hiss(length, { frequency: 185 * pitch, q: 2.8 }, random);
  const jet = hiss(length, { frequency: 520 * pitch, q: 0.9 }, random);
  const rise = 0.002 + 0.003 * random();
  const pulse = signal(length);
  for (let i = 0; i < length; i++) {
    const age = i / (scale * SYNTH_RATE);
    const air = body[i] + 0.82 * stack[i] + 0.38 * jet[i];
    const tail = Math.min(1, (length - 1 - i) / (0.01 * SYNTH_RATE));
    pulse[i] =
      air * (1 - Math.exp(-age / rise)) * Math.exp(-age / 0.038) * tail;
  }
  mixPulse(out, pulse, load);
}

function mixPulse(out: Signal, pulse: Signal, load: number) {
  const count = Math.round(0.02 * SYNTH_RATE);
  let energy = 0;
  for (let i = 0; i < count; i++) energy += pulse[i] ** 2;
  const gain = (0.44 * load) / Math.sqrt(energy / count + 1e-9);
  for (let i = 0; i < pulse.length; i++) out[i] += pulse[i] * gain;
}

function softenPeak(value: number) {
  const peak = Math.abs(value);
  if (peak <= 0.7) return value;
  return Math.sign(value) * (0.7 + 0.25 * Math.tanh((peak - 0.7) / 0.25));
}

function fadedTo(gain: number, out: Signal, lag: number) {
  const fade = 0.02 * SYNTH_RATE;
  const start = Math.round(lag * SYNTH_RATE);
  const take = new Float32Array(out.length);
  for (let i = start; i < take.length; i++) {
    const tail = Math.min(1, (take.length - 1 - i) / fade);
    take[i] = softenPeak(out[i - start] * gain) * tail;
  }
  return take;
}

function beatTake(exhaust: Exhaust, index: number, random: Random) {
  const gap = BEAT_GAPS[Math.floor(index / BEATS_PER_TEMPO)];
  const pace =
    exhaust.pace * Math.max(SHORTEST_BEAT, Math.min(1, gap / FULL_BEAT_GAP));
  const side = 1 - exhaust.unevenness * SIDES[index % SIDES.length];
  const load = side * (0.89 + 0.25 * random());
  const duration = pace * (0.88 + 0.24 * random());
  const lag = 0.006 * pace * random();
  const pitch = exhaust.pitch * (0.98 + 0.04 * random());
  const bright = exhaust.bright + JET_DB[index % JET_DB.length];
  const steam = escapingSteam(
    { ...exhaust, bright, pitch },
    { pace: duration, load },
    random,
  );
  pressurePulse(steam, pitch, duration, load, random);
  return fadedTo(exhaust.gain, steam, lag);
}

export function exhaustTakes(kind: ExhaustKind) {
  const random = seededRandom(SEED);
  return Array.from({ length: BEATS_PER_TEMPO * BEAT_GAPS.length }, (_, i) =>
    beatTake(EXHAUSTS[kind], i, random),
  );
}

export function exhaustTakeIndex(beat: number, gap: number) {
  let tempo = 0;
  while (
    tempo + 1 < BEAT_GAPS.length &&
    gap < (BEAT_GAPS[tempo] + BEAT_GAPS[tempo + 1]) / 2
  )
    tempo++;
  const side = beat % SIDES.length;
  const variant =
    beat < BEATS_PER_TEMPO
      ? beat
      : side + (seededRandom(beat)() < 0.5 ? 0 : SIDES.length);
  return tempo * BEATS_PER_TEMPO + variant;
}
