import {
  fromDecibel,
  seededRandom,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { darken, seamless } from './seamless';
import { drift, hiss } from './steam-noise';

type Tone = readonly [frequency: number, gain: number, rate: number];

const SECONDS = 6;
const OVERLAP = 0.6;
const GRIND_GAIN = 1.4;
const SQUEAL_GAIN = 1.55;
const CHATTER = 0.7;
const DARK_ABOVE = 900;
const GRIND = [
  [210, 1.6, -17],
  [430, 1.8, -15],
  [760, 2, -17],
  [1250, 1.8, -22],
  [2100, 1.5, -30],
] as const;
const TONES = [
  [1068, 0.5, 2.2],
  [1610, 0.8, 1.6],
  [2415, 1, 1.3],
  [2466, 0.5, 2.1],
  [3230, 0.45, 1.7],
  [4840, 0.18, 2.4],
] as const;
const CURVE_TONES = [
  [1320, 0.7, 1.4],
  [1985, 1, 1.1],
  [2660, 0.5, 1.9],
  [3970, 0.2, 1.3],
] as const;
const WAVER = 0.006;
const BREATH = 0.12;

export function brakeGrindTake() {
  const random = seededRandom(11);
  const out = signal(SECONDS * SYNTH_RATE);
  const chatter = drift(out.length, 28, random);
  const slow = drift(out.length, 3, random);
  for (const [frequency, q, level] of GRIND) {
    const noise = hiss(out.length, { frequency, q }, random);
    const gain = fromDecibel(level);
    for (let i = 0; i < out.length; i++) {
      const slip = 1 + CHATTER * chatter[i] + 0.2 * slow[i];
      out[i] += noise[i] * gain * Math.max(0.1, slip);
    }
  }
  darken(out, DARK_ABOVE);
  return seamless(out, OVERLAP, GRIND_GAIN);
}

function addTone(out: Signal, [frequency, gain, rate]: Tone, random: Random) {
  const waver = drift(out.length, 4, random);
  const swell = drift(out.length, rate, random);
  const breath = hiss(out.length, { frequency, q: 18 }, random);
  let phase = random();
  for (let i = 0; i < out.length; i++) {
    phase += (frequency * (1 + WAVER * waver[i])) / SYNTH_RATE;
    const level = gain * Math.max(0, 0.55 + 0.6 * swell[i]);
    out[i] += level * (Math.sin(6.2832 * phase) + BREATH * 4 * breath[i]) * 0.3;
  }
}

function squealing(tones: readonly Tone[], seed: number) {
  const random = seededRandom(seed);
  const out = signal(SECONDS * SYNTH_RATE);
  for (const tone of tones) addTone(out, tone, random);
  const slip = drift(out.length, 2.4, random);
  let contact = 0;
  const follow = 1 - Math.exp(-1 / (0.035 * SYNTH_RATE));
  for (let i = 0; i < out.length; i++) {
    const grip = Math.min(1, Math.max(0, 0.72 + 0.65 * slip[i]));
    contact += (grip - contact) * follow;
    out[i] = Math.tanh(out[i]) * (0.18 + 0.82 * contact);
  }
  return seamless(out, OVERLAP, SQUEAL_GAIN);
}

export const brakeSquealTake = () => squealing(TONES, 29);
export const curveSquealTake = () => squealing(CURVE_TONES, 41);
