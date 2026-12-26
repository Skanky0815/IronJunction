import {
  gauss,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';

function levelled(out: Signal) {
  let energy = 0;
  for (const value of out) energy += value * value;
  const gain = 1 / Math.sqrt(energy / out.length);
  for (let i = 0; i < out.length; i++) out[i] *= gain;
  return out;
}

export function drift(length: number, frequency: number, random: Random) {
  const out = signal(length);
  const follow = 1 - Math.exp((-6.28 * frequency) / SYNTH_RATE);
  let value = 0;
  for (let i = 0; i < out.length; i++) {
    value += follow * (gauss(random) - value);
    out[i] = value;
  }
  return levelled(out);
}

export function hiss(
  length: number,
  { frequency, q }: { frequency: number; q: number },
  random: Random,
) {
  const out = signal(length);
  const g = Math.tan((Math.PI * frequency) / SYNTH_RATE);
  const a = 1 / (1 + g * (g + 1 / q));
  let first = 0;
  let second = 0;
  for (let i = 0; i < out.length; i++) {
    const band = a * (first + g * (gauss(random) - second));
    const low = second + g * band;
    first = 2 * band - first;
    second = 2 * low - second;
    out[i] = band;
  }
  return levelled(out);
}
