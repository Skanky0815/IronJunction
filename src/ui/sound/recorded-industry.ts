import { load, decodeClips as decode } from './recorded-running';

const clips = [
  ['saw', 10],
  ['mine', 12],
  ['woodDoor', 1.2],
  ['ironDoor', 1.2],
  ['latch', 0.8],
  ['slam', 0.8],
  ['timber', 8],
  ['gravel', 5],
  ['clock', 2],
] as const;

const yards = [
  ['cart', 9],
  ['crates', 9],
  ['sacks', 8],
  ['coalwork', 9],
  ['waterfront', 10],
  ['winch', 11],
  ['horse', 9],
  ['bellshop', 1.8],
] as const;

export type IndustryTake = (typeof clips | typeof yards)[number][0];

const platform = [
  ['coachOpen', 0.48],
  ['coachShut', 0.7],
  ['steps', 5.6],
  ['case', 0.9],
  ['trolley', 4.8],
] as const;

export type PlatformTake = (typeof platform)[number][0];

export const industryTakes = (data: DataView) => decode(data, clips);

export const loadIndustry = () =>
  load(new URL('./recordings/industry.pcm', import.meta.url), industryTakes);

export const loadYards = () =>
  load(new URL('./recordings/yards.pcm', import.meta.url), (data) =>
    decode(data, yards),
  );

export const loadPlatform = () =>
  load(new URL('./recordings/platform.pcm', import.meta.url), (data) =>
    decode(data, platform),
  );
