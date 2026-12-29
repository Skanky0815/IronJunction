import { decodeClips, load } from './recorded-running';

const clips = [
  ['fire', 11],
  ['wind', 8],
  ['fittings', 5],
  ['stoke', 3.6],
  ['regulator', 0.46],
  ['notch', 0.28],
  ['brakeValve', 1.35],
] as const;
export type CabTake = (typeof clips)[number][0];
export const cabTakes = (data: DataView) => decodeClips(data, clips);
export const loadCab = () =>
  load(new URL('./recordings/cab.pcm', import.meta.url), cabTakes);
