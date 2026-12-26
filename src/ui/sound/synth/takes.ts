import { bellTake } from './bell-take';
import { crankTake } from './crank-take';
import { leverTake } from './lever-take';
import { SYNTH_RATE, type Signal } from './resonance';

const SEEDS = [11, 29];
const PEAK = 0.8;
const FADE_SAMPLES = 0.03 * SYNTH_RATE;
const MAKERS = { lever: leverTake, crank: crankTake, bell: bellTake };

export type TakeName = keyof typeof MAKERS;
export type TakeMessage = {
  name: TakeName;
  takes: Float32Array<ArrayBuffer>[];
};
export const TAKE_NAMES: TakeName[] = ['lever', 'crank', 'bell'];

function fadeOut(take: Signal) {
  for (let i = 0; i < FADE_SAMPLES; i++)
    take[take.length - 1 - i] *= i / FADE_SAMPLES;
  return take;
}

export function renderTakes(name: TakeName): TakeMessage {
  const raw = SEEDS.map((seed) => fadeOut(MAKERS[name](seed)));
  let peak = 0;
  for (const take of raw)
    for (const value of take) peak = Math.max(peak, Math.abs(value));
  const takes = raw.map((take) =>
    Float32Array.from(take, (value) => (value * PEAK) / peak),
  );
  return { name, takes };
}
