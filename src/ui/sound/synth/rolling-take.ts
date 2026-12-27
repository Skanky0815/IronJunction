import {
  fromDecibel,
  gauss,
  resonate,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
} from './resonance';
import { darken, seamless } from './seamless';
import { drift, hiss } from './steam-noise';

type Layer = readonly [
  frequency: number,
  q: number,
  level: number,
  depth: number,
  rate: number,
];

const RUMBLE_SECONDS = 7;
const OVERLAP = 0.6;
const RUMBLE_GAIN = 1.6;
const LAYERS: readonly Layer[] = [
  [58, 1.6, -13, 0.35, 5],
  [105, 1.8, -12, 0.4, 7],
  [185, 1.6, -15, 0.45, 9],
  [320, 1.3, -17, 0.45, 11],
  [600, 1.1, -24, 0.4, 12],
];
const DARK_ABOVE = 420;
const JOINT_SECONDS = 0.32;
const JOINT_SEEDS = [11, 17, 23, 29, 41, 53];
const JOINT_PEAK = 0.8;
const BODY = [
  [82, 0.16, 0.9],
  [131, 0.115, 0.88],
  [214, 0.09, 0.88],
  [368, 0.052, 0.66],
  [545, 0.043, 0.78],
  [830, 0.05, 1],
  [1290, 0.03, 0.7],
  [1780, 0.055, 0.22],
  [2640, 0.04, 0.16],
] as const;

export function rumbleTake(brighter = 2.5) {
  const random = seededRandom(11);
  const out = signal(RUMBLE_SECONDS * SYNTH_RATE);
  LAYERS.forEach(([frequency, q, level, depth, rate], layer) => {
    const noise = hiss(out.length, { frequency, q }, random);
    const swell = drift(out.length, rate, random);
    const gain = fromDecibel(level + (layer > 2 ? brighter : 0));
    for (let i = 0; i < out.length; i++)
      out[i] += noise[i] * gain * Math.max(0.15, 1 + depth * swell[i]);
  });
  darken(out, DARK_ABOVE * fromDecibel(brighter));
  return seamless(out, OVERLAP, RUMBLE_GAIN);
}

function jointTake(seed: number) {
  const random = seededRandom(seed);
  const force = signal(JOINT_SECONDS * SYNTH_RATE);
  const heavy = { force: 1, ms: 1, rough: 0.28 };
  strike(force, { at: 0.001, ...heavy }, random);
  strike(force, { at: 0.009, ...heavy, force: 0.55 }, random);
  const contact = 0.008 + 0.002 * random();
  strike(force, { at: contact, force: 0.22, ms: 0.28, rough: 0.45 }, random);
  const out = resonate(
    force,
    BODY.map(([frequency, ring, gain]) => [
      frequency * (1 + 0.03 * gauss(random)),
      ring,
      (gain * (0.8 + 0.4 * random()) * frequency) / 200,
    ]),
  );
  let peak = 0;
  for (const value of out) peak = Math.max(peak, Math.abs(value));
  const fade = 0.04 * SYNTH_RATE;
  return Float32Array.from(
    out,
    (value, i) =>
      ((value * JOINT_PEAK) / peak) * Math.min(1, (out.length - 1 - i) / fade),
  );
}

export const jointTakes = () => JOINT_SEEDS.map(jointTake);
