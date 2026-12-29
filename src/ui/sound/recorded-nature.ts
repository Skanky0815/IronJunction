import { decodeClips, load } from './recorded-running';

const clips = [
  ['breeze', 13],
  ['meadow', 4],
  ['crickets', 12],
  ['dawn', 14.8],
  ['songbird', 12.5],
  ['drumming', 4.8],
  ['owl', 2.7],
  ['pigeon', 3.8],
  ['rooster', 3.6],
  ['dog', 1.3],
  ['crow', 3.7],
  ['horn', 4.2],
  ['gulls', 5.9],
  ['mooring', 6.1],
  ['carriage', 13.75],
  ['shop', 3.35],
  ['dishes', 1.32],
  ['churchBell', 8.8],
] as const;

export type NatureTake =
  import('./recorded-village').VillageTake | (typeof clips)[number][0];

export const natureTakes = (data: DataView) => decodeClips(data, clips);
export const loadNature = () =>
  load(new URL('./recordings/nature.pcm', import.meta.url), natureTakes);
