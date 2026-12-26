import {
  gauss,
  mix,
  seededRandom,
  signal,
  strike,
  SYNTH_RATE,
  vibrate,
  type Random,
  type Signal,
} from './resonance';
import { inRoom } from './room';

const SECONDS = 1.5;
const MESH_FREQUENCY = 387;
const TEETH = 11;
const WHEEL_TEETH = 37;
const TURNS_PER_SECOND = 2.6;
const TOOTH_JITTER = 0.035;
const SCRAPE = 0.35 * 0.12;

const GEAR = {
  counts: [5, 8, 12, 18, 18, 18, 16, 12],
  rings: [0.1, 0.09, 0.07, 0.055, 0.04, 0.03, 0.02, 0.015],
  levels: [-33, -25, -17.5, -12.7, -20.5, -28, -30, -36],
  window: [0.4, SECONDS - 0.45],
} as const;

const PAWL = {
  counts: [4, 6, 10, 14, 18, 20, 20, 14],
  rings: [0.2, 0.2, 0.18, 0.14, 0.1, 0.08, 0.06, 0.04],
  levels: [-34, -27, -23, -21, -22, -25, -29, -38],
  window: [0.003, 0.05],
} as const;

function speedAt(t: number) {
  const up = Math.min(1, t / 0.22);
  const down = Math.min(1, (SECONDS - t) / 0.32);
  return Math.sin((up * Math.PI) / 2) * Math.sin((down * Math.PI) / 2) ** 0.8;
}

function meshAt(t: number, speed: number, wobble: number) {
  const turn = 2 * Math.PI * TURNS_PER_SECOND * t;
  const push = 1 + 0.045 * Math.sin(turn) + 0.02 * Math.sin(2 * turn + 1);
  return MESH_FREQUENCY * speed * (push + wobble * 1.5);
}

function toothProfile(count: number, base: number, span: number, r: Random) {
  return Array.from({ length: count }, () => base + span * r());
}

function toothStrikes(force: Signal, random: Random) {
  const small = toothProfile(TEETH, 0.55, 0.75, random);
  const large = toothProfile(WHEEL_TEETH, 0.8, 0.4, random);
  return (tooth: number, t: number, speed: number, rate: number) => {
    const at = t + (TOOTH_JITTER * gauss(random)) / Math.max(60, rate) + 0.001;
    const shape = small[tooth % TEETH] * large[tooth % WHEEL_TEETH];
    const push = shape * (0.35 + 0.65 * speed) * (1 + 0.22 * gauss(random));
    const ms = 0.55 + 0.5 * random();
    strike(force, { at, force: push, ms, rough: 0.35 }, random);
  };
}

function gearForce(random: Random) {
  const force = signal((SECONDS + 0.35) * SYNTH_RATE);
  const scrape = signal(force.length);
  const mesh = toothStrikes(force, random);
  let [phase, tooth, wobble, soft] = [0, 0, 0, 0];
  for (let i = 0; i < SECONDS * SYNTH_RATE; i++) {
    const t = i / SYNTH_RATE;
    const speed = speedAt(t);
    wobble += 0.0004 * (gauss(random) - wobble);
    const rate = meshAt(t, speed, wobble);
    phase += rate / SYNTH_RATE;
    if (phase >= 1) {
      phase -= 1;
      tooth++;
      if (speed > 0.03) mesh(tooth, t, speed, rate);
    }
    soft += 0.4 * (gauss(random) - soft);
    scrape[i] = soft * scrapeAt(t, speed, phase);
  }
  return force.map((value, i) => value + scrape[i] * SCRAPE);
}

function scrapeAt(t: number, speed: number, phase: number) {
  const tooth = 0.6 + 0.4 * Math.sin(2 * Math.PI * phase);
  const turn = 1 + 0.3 * Math.sin(2 * Math.PI * TURNS_PER_SECOND * t);
  return speed ** 1.4 * tooth * turn;
}

function pawl(gain: number, random: Random): Signal {
  const force = signal(0.3 * SYNTH_RATE);
  let [at, push, gap] = [0.001, 1, 0.013];
  for (let i = 0; i < 4; i++) {
    const ms = 0.5 * (1 + 0.4 * random());
    strike(force, { at, force: push, ms }, random);
    at += gap * (0.7 + 0.6 * random());
    gap *= 0.65;
    push *= 0.5 * (0.7 + 0.6 * random());
  }
  const levels = PAWL.levels.map((level) => level + gain);
  return vibrate(force, { ...PAWL, levels }, random);
}

export function crankTake(seed: number) {
  const random = seededRandom(seed);
  const gear = vibrate(gearForce(random), GEAR, random);
  const out = signal(gear.length + 0.15 * SYNTH_RATE);
  mix(out, gear, 0.05);
  mix(out, pawl(-3, random), 0);
  mix(out, pawl(0, random), SECONDS - 0.02);
  return inRoom(out, { wet: 0.12, seconds: 0.35 }, random);
}
