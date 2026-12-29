import { decodeClips, load } from './recorded-running';

export const TABLE_START = 1.2;

const clips = [
  ['tableRoll', TABLE_START + 6],
  ['tableLock', 1.3],
  ['slag', 7],
  ['sand', 5],
  ['scrape', 5],
  ['tools', 5],
  ['pivot', 3],
  ['valve', 0.9],
  ['smokeDoor', 1.8],
  ['hoist', 4],
] as const;

export type WorkshopTake = (typeof clips)[number][0];
export const workshopTakes = (data: DataView) => decodeClips(data, clips);
export const loadWorkshop = () =>
  load(new URL('./recordings/workshop.pcm', import.meta.url), workshopTakes);
