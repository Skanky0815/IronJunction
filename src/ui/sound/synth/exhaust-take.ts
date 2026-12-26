import {
  fromDecibel,
  gauss,
  resonate,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { drift, hiss } from './steam-noise';

export type ExhaustKind = 'goods' | 'express' | 'tank';
type Exhaust = {
  levels: readonly number[];
  decays: readonly number[];
  rise: number;
  pipes: readonly (readonly [frequency: number, ring: number, gain: number])[];
  unevenness: number;
  crackle: number;
  gain: number;
};
type Beat = { exhaust: Exhaust; rise: number; decays: number[]; load: number };

const BANDS = [70, 130, 240, 430, 800, 1500, 2900, 6000];
const SIDES = [0, 0.6, 0.2, 1];
const BEATS_PER_TEMPO = 8;
const BEAT_GAPS = [0.6, 0.18];
const SEED = 11;

const EXHAUSTS: Record<ExhaustKind, Exhaust> = {
  goods: {
    levels: [-13, -7, -5, -9, -15, -21, -27, -35],
    decays: [0.13, 0.13, 0.12, 0.1, 0.08, 0.07, 0.07, 0.09],
    rise: 0.022,
    pipes: [
      [62, 0.22, 0.0011],
      [118, 0.16, 0.0031],
      [205, 0.1, 0.0037],
    ],
    unevenness: 0.18,
    crackle: 0.35,
    gain: 0.187,
  },
  express: {
    levels: [-19, -12, -9, -8, -9, -12, -17, -25],
    decays: [0.09, 0.09, 0.085, 0.075, 0.065, 0.055, 0.05, 0.06],
    rise: 0.009,
    pipes: [
      [88, 0.14, 0.0011],
      [171, 0.1, 0.0034],
      [262, 0.08, 0.0048],
    ],
    unevenness: 0.1,
    crackle: 0.5,
    gain: 0.198,
  },
  tank: {
    levels: [-26, -17, -11, -9, -10, -13, -16, -21],
    decays: [0.06, 0.06, 0.055, 0.05, 0.045, 0.045, 0.05, 0.07],
    rise: 0.006,
    pipes: [
      [145, 0.09, 0.0025],
      [290, 0.07, 0.0086],
    ],
    unevenness: 0.25,
    crackle: 0.6,
    gain: 0.31,
  },
};

function envelope(length: number, rise: number, decay: number, load: number) {
  return signal(length).map((_, i) => {
    const t = i / SYNTH_RATE - rise;
    if (t < 0) return load * Math.sin((Math.PI / 2) * (1 + t / rise)) ** 2;
    const body = 0.8 * Math.exp(-t / decay);
    return load * (body + 0.2 * Math.exp(-t / (decay * 2.2)));
  });
}

function escapingSteam(beat: Beat, length: number, random: Random) {
  const { levels, crackle } = beat.exhaust;
  const out = signal(length);
  const slow = drift(length, 45, random);
  const fast = drift(length, 160, random);
  BANDS.forEach((frequency, band) => {
    const noise = hiss(length, { frequency, q: band < 2 ? 1.3 : 0.9 }, random);
    const load = beat.load * (1 + 0.12 * gauss(random));
    const shape = envelope(length, beat.rise, beat.decays[band], load);
    const rough = crackle * (band < 3 ? 0.4 : 0.8);
    const gain = fromDecibel(levels[band]);
    for (let i = 0; i < length; i++) {
      const flutter = 1 + rough * (0.6 * slow[i] + 0.4 * fast[i]);
      out[i] += noise[i] * gain * shape[i] * Math.max(0.15, flutter);
    }
  });
  return out;
}

function chimney(beat: Beat, length: number, random: Random) {
  const force = signal(length);
  const ms = (beat.rise * 1.2 + 0.012) * 1000;
  strike(force, { at: 0, force: beat.load * 3, ms }, random);
  const noise = hiss(length, { frequency: 160, q: 0.6 }, random);
  const shape = envelope(length, beat.rise, beat.decays[1], beat.load);
  for (let i = 0; i < length; i++) force[i] += noise[i] * shape[i] * 0.05;
  return resonate(force, beat.exhaust.pipes);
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
  const rise =
    exhaust.rise *
    (0.8 + 0.4 * random()) *
    Math.min(1, Math.max(0.45, gap * 2.5));
  const decays = exhaust.decays.map(
    (decay) => Math.min(decay, gap * 0.3) * (0.85 + 0.3 * random()),
  );
  const side = 1 - exhaust.unevenness * SIDES[index % SIDES.length];
  const beat = {
    exhaust,
    rise,
    decays,
    load: side * (1 + 0.1 * gauss(random)),
  };
  const length = Math.round((rise + Math.max(...decays) * 7) * SYNTH_RATE);
  const out = escapingSteam(beat, length, random);
  const pipe = chimney(beat, length, random);
  for (let i = 0; i < length; i++) out[i] += pipe[i];
  return fadedTo(exhaust.gain, out);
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
