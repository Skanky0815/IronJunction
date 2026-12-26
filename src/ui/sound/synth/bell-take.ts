import {
  gauss,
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

const SECONDS = 1.1;
const RING_OUT = 1.3;
const STROKES_PER_SECOND = 24;
const STROKE_JITTER = 0.09;
const WINDOW = [0.3, SECONDS - 0.1] as const;

const PARTIALS = [
  [867, 0.12, -42],
  [1307, 1.6, -37],
  [1348, 2, -36],
  [3029, 0.7, -36],
  [3357, 0.9, -38],
  [3422, 1, -38],
  [5408, 0.5, -30],
  [6053, 0.45, -34],
  [6111, 0.55, -22],
  [8209, 0.35, -32],
  [9322, 0.4, -29],
  [11402, 0.28, -31],
  [13002, 0.2, -33],
];

const CASE = {
  counts: [3, 6, 10, 14, 16, 16, 14, 10],
  rings: [0.1, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02],
  levels: [-55, -45, -40, -38, -39, -42, -43, -49],
  window: WINDOW,
} as const;

function clapper(random: Random) {
  const gong = signal((SECONDS + RING_OUT) * SYNTH_RATE);
  const box = signal(gong.length);
  const tap = (at: number, force: number, ms: number) =>
    strike(box, { at, force, ms }, random);
  let at = 0.03;
  for (let stroke = 0; at < SECONDS; stroke++) {
    const swing = Math.min(1, 0.45 + stroke * 0.2);
    const fade = Math.min(1, (SECONDS - at) / 0.12 + 0.5);
    const side = stroke % 2 ? 1 : 0.82;
    const force = swing * fade * side * (1 + 0.2 * gauss(random));
    const ms = 0.12 + 0.05 * random();
    strike(gong, { at, force, ms, rough: 0.4 }, random);
    tap(at + 0.004 + 0.003 * random(), swing * (0.6 + 0.6 * random()), 0.6);
    tap(at + 0.45 / STROKES_PER_SECOND, swing * (0.3 + 0.4 * random()), 0.8);
    const pace = STROKES_PER_SECOND * (0.85 + 0.15 * swing);
    at += (1 + STROKE_JITTER * gauss(random)) / pace;
  }
  return { gong, box };
}

export function bellTake(seed: number) {
  const random = seededRandom(seed);
  const { gong, box } = clapper(random);
  const out = signal(gong.length);
  for (const [frequency, ring, level] of PARTIALS) {
    const tuned = frequency * (1 + 0.0008 * gauss(random));
    mixLevelled(out, resonate(gong, [[tuned, ring, 1]]), level, WINDOW);
  }
  const wood = vibrate(box, CASE, random);
  for (let i = 0; i < out.length; i++) out[i] += wood[i];
  return inRoom(out, { wet: 0.12, seconds: 0.35 }, random);
}
