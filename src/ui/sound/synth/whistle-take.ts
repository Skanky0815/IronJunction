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

type Whistle = {
  frequency: number;
  seconds: number;
  rise: number;
  release: number;
  bend: number;
  room: { wet: number; seconds: number };
};

const TAIL = 0.6;
const HARMONICS = [0, -17, -11, -26, -20, -32, -30];

const SHUNTING: Whistle = {
  frequency: 494,
  seconds: 0.13,
  rise: 0.024,
  release: 0.03,
  bend: 0.07,
  room: { wet: 0.2, seconds: 1.1 },
};

const TRAIN: Whistle = {
  frequency: 415,
  seconds: 1.5,
  rise: 0.13,
  release: 0.055,
  bend: 0.09,
  room: { wet: 0.26, seconds: 1.7 },
};

function steamPressure(part: Whistle) {
  return signal((part.seconds + TAIL) * SYNTH_RATE).map((_, i) => {
    const t = i / SYNTH_RATE;
    const after = Math.max(0, t - part.seconds);
    const open = 1 - Math.exp((-Math.max(0, t - 0.03) / part.rise) * 2.2);
    return open * Math.exp(-after / part.release);
  });
}

function blow(part: Whistle, pressure: Signal, random: Random) {
  const count = pressure.length;
  const sway = drift(count, 7, random);
  const shake = drift(count, 60, random);
  const flutter = HARMONICS.map(() => drift(count, 18, random));
  let phase = 0;
  return pressure.map((p, i) => {
    const bend = part.bend * (1 - p) ** 1.5;
    const wander = 0.0022 * sway[i] + 0.0025 * shake[i];
    phase += (part.frequency * (1 - bend + wander)) / SYNTH_RATE;
    return HARMONICS.reduce((sum, level, h) => {
      const swell = Math.max(0, 1 + (0.1 + 0.06 * h) * flutter[h][i]);
      const tone = Math.sin(6.2832 * (h + 1) * phase + h);
      return sum + fromDecibel(level) * tone * swell * p ** (1 + h * 0.35);
    }, 0);
  });
}

function valveSteam(out: Signal, part: Whistle, random: Random) {
  const jet = hiss(out.length, { frequency: 3200, q: 0.8 }, random);
  const air = hiss(out.length, { frequency: 950, q: 1.2 }, random);
  for (let i = 0; i < out.length; i++) {
    const t = i / SYNTH_RATE;
    const after = Math.max(0, t - part.seconds);
    const opening = Math.exp(-t / 0.065);
    const closing = 1 - Math.exp(-after / 0.016);
    const flow = Math.min(1, t / 0.012) * Math.exp(-after / 0.09);
    const breath = 0.034 + 0.13 * opening + 0.09 * closing;
    out[i] += flow * breath * (0.7 * jet[i] + 0.45 * air[i]);
  }
}

function whistleTake(part: Whistle, seed: number) {
  const random = seededRandom(seed);
  const out = blow(part, steamPressure(part), random);
  valveSteam(out, part, seededRandom(seed + 1));
  return inRoom(out, part.room, random);
}

export const shuntingWhistleTake = (seed: number) =>
  whistleTake(SHUNTING, seed);
export const trainWhistleTake = (seed: number) => whistleTake(TRAIN, seed);
