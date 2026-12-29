import { decodeClips, load } from './recorded-running';

const clips = [
  ['cow', 2],
  ['sheep', 3.3],
  ['duck', 5],
  ['frogs', 7],
  ['bees', 5.7],
  ['smith', 4.4],
  ['schoolyard', 6],
  ['bicycle', 2],
  ['motorcar', 6],
] as const;

export type VillageTake = (typeof clips)[number][0];
export const villageTakes = (data: DataView) => decodeClips(data, clips);
export const loadVillage = () =>
  load(new URL('./recordings/village.pcm', import.meta.url), villageTakes);
