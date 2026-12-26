import {
  fromDecibel,
  seededRandom,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { inRoom } from './room';
import { drift, hiss } from './steam-noise';

type Blast = readonly [at: number, seconds: number];
export type GuardWhistle = {
  tones: readonly number[];
  trill: number;
  depth: number;
  sway: number;
  blasts: readonly Blast[];
};

const TAIL = 0.5;
const RISE = 0.018;
const RELEASE = 0.022;
const HARMONICS = [0, -24, -30];
const BREATH = [
  { frequency: 2600, q: 2.5, level: -27 },
  { frequency: 5200, q: 0.8, level: -36 },
];
const ROOM = { wet: 0.22, seconds: 1.2 };

export const PEA_WHISTLE: GuardWhistle = {
  tones: [2860],
  trill: 34,
  depth: 0.75,
  sway: 0.035,
  blasts: [[0, 0.85]],
};

function breathOf({ blasts }: GuardWhistle) {
  const [at, seconds] = blasts[blasts.length - 1];
  return signal((at + seconds + TAIL) * SYNTH_RATE).map((_, i) => {
    const t = i / SYNTH_RATE;
    return Math.max(
      ...blasts.map(([from, length]) => {
        if (t < from) return 0;
        const open = 1 - Math.exp((from - t) / RISE);
        const after = Math.max(0, t - from - length);
        const sag = 1 - 0.12 * Math.min(1, (t - from) / length);
        return open * sag * Math.exp(-after / RELEASE);
      }),
    );
  });
}

function pea(part: GuardWhistle, breath: Signal, random: Random) {
  const wander = drift(breath.length, 6, random);
  const rattle = drift(breath.length, 90, random);
  let turn = 0;
  return breath.map((p, i) => {
    const rate = part.trill * (0.55 + 0.45 * p) * (1 + 0.07 * wander[i]);
    turn += rate / SYNTH_RATE;
    return Math.cos(6.2832 * turn) + 0.16 * rattle[i];
  });
}

function sing(
  part: GuardWhistle,
  { breath, ball }: { breath: Signal; ball: Signal },
  random: Random,
) {
  const out = signal(breath.length);
  for (const tone of part.tones) {
    const shake = drift(breath.length, 25, random);
    let phase = 0;
    for (let i = 0; i < out.length; i++) {
      const p = breath[i];
      const bend = 0.09 * (1 - p) ** 1.4;
      const pitch = 1 - bend + part.sway * ball[i] + 0.003 * shake[i];
      phase += (tone * pitch) / SYNTH_RATE;
      const open = 1 - part.depth * (0.5 - 0.5 * ball[i]);
      HARMONICS.forEach((level, h) => {
        const wave = Math.sin(6.2832 * (h + 1) * phase);
        out[i] += wave * fromDecibel(level) * Math.max(0.05, open) * p;
      });
    }
  }
  return out;
}

export function guardTake(seed: number, part = PEA_WHISTLE) {
  const random = seededRandom(seed);
  const breath = breathOf(part);
  const ball = pea(part, breath, random);
  const out = sing(part, { breath, ball }, random);
  for (const { level, ...band } of BREATH) {
    const noise = hiss(out.length, band, random);
    const gain = fromDecibel(level) * part.tones.length;
    for (let i = 0; i < out.length; i++) out[i] += noise[i] * gain * breath[i];
  }
  return inRoom(out, ROOM, random);
}
