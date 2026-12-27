import {
  gauss,
  mix,
  mixLevelled,
  resonate,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
  vibrate,
  type Random,
} from './resonance';
import { inRoom } from './room';

type Tap = readonly [at: number, force: number];
type Contact = {
  at: number;
  ms: number;
  taps: readonly Tap[];
  levels: readonly number[];
  rings: readonly number[];
  tones?: readonly (readonly [
    frequency: number,
    ring: number,
    level: number,
  ])[];
};

const SECONDS = 1.5;
const CONTACT_SECONDS = 0.7;
const COUNTS = [2, 4, 6, 9, 14, 22, 28, 24];
const LIGHT = [0.1, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02];
const DULL = [0.2, 0.2, 0.16, 0.1, 0.06, 0.05, 0.04, 0.03];
const FULL = [0.22, 0.24, 0.2, 0.15, 0.1, 0.07, 0.05, 0.03];
const ATTACK = [0.001, 0.035] as const;
const RINGING = [0.02, 0.12] as const;

const HANDLE_SQUEEZE: Contact = {
  at: 0,
  ms: 0.4,
  taps: [
    [0, 0.5],
    [0.016, 0.35],
  ],
  levels: [-54, -44, -37, -32, -30, -31, -36, -46],
  rings: LIGHT,
};
const BOLT_OUT: Contact = {
  at: 0.055,
  ms: 0.4,
  taps: [
    [0, 1],
    [0.009, 0.35],
    [0.021, 0.2],
  ],
  levels: [-42, -32, -26, -22, -20, -21, -25, -35],
  rings: LIGHT,
};
const LEVER_STOP: Contact = {
  at: 0.5,
  ms: 1.6,
  taps: [
    [0, 1],
    [0.03, 0.25],
  ],
  levels: [-26, -19, -19, -23, -27, -32, -38, -46],
  rings: DULL,
};
const BOLT_IN: Contact = {
  at: 0.66,
  ms: 0.4,
  taps: [
    [0, 1],
    [0.012, 0.45],
    [0.029, 0.25],
    [0.05, 0.12],
  ],
  levels: [-28, -19, -14, -12, -12, -14, -20, -30],
  rings: FULL,
  tones: [
    [330, 0.35, -30],
    [732, 0.4, -34],
    [1125, 0.25, -38],
    [1445, 0.25, -38],
  ],
};
const HANDLE_REST: Contact = {
  at: 0.735,
  ms: 0.4,
  taps: [
    [0, 1],
    [0.014, 0.3],
  ],
  levels: [-44, -34, -28, -24, -24, -26, -31, -40],
  rings: LIGHT,
};

function contact(part: Contact, random: Random) {
  const force = signal(CONTACT_SECONDS * SYNTH_RATE);
  for (const [at, push] of part.taps)
    strike(
      force,
      {
        at: 0.001 + at * (0.9 + 0.2 * random()),
        force: push * (0.85 + 0.3 * random()),
        ms: part.ms * (0.9 + 0.2 * random()),
        rough: 0.4,
      },
      random,
    );
  const { rings, levels } = part;
  const corpus = { counts: COUNTS, rings, levels, window: ATTACK };
  const out = vibrate(force, corpus, random);
  for (const [frequency, ring, level] of part.tones ?? []) {
    const tuned = frequency * (1 + 0.004 * gauss(random));
    const tone = resonate(force, [[tuned, ring * (0.9 + 0.2 * random()), 1]]);
    mixLevelled(out, tone, level + 1.5 * gauss(random), RINGING);
  }
  return out;
}

export function leverTake(seed: number) {
  const random = seededRandom(seed);
  const out = signal(SECONDS * SYNTH_RATE);
  const parts = [
    HANDLE_SQUEEZE,
    BOLT_OUT,
    LEVER_STOP,
    BOLT_IN,
    { ...HANDLE_REST, at: HANDLE_REST.at + 0.01 * random() },
  ];
  for (const part of parts) mix(out, contact(part, random), 0.005 + part.at);
  return inRoom(out, { wet: 0.12, seconds: 0.35 }, random);
}

export function routeSwitchTake(seed: number) {
  const random = seededRandom(seed);
  const out = signal(SYNTH_RATE);
  const latch: Contact = {
    ...BOLT_IN,
    ms: 0.65,
    taps: [
      [0, 1],
      [0.018, 0.32],
    ],
    rings: DULL,
    tones: [
      [510, 0.16, -29],
      [1260, 0.11, -34],
    ],
  };
  mix(out, contact(BOLT_OUT, random), 0.005);
  mix(out, contact(latch, random), 0.35);
  return inRoom(out, { wet: 0.1, seconds: 0.25 }, random);
}
