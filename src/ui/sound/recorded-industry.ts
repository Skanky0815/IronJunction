import { load, read } from './recorded-running';
import { SYNTH_RATE } from './synth/resonance';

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

export type IndustryTake = (typeof clips)[number][0];

export function industryTakes(data: DataView) {
  const lengths = clips.map(([, seconds]) =>
    Math.round((seconds * SYNTH_RATE) / 2),
  );
  if (data.byteLength !== 2 * lengths.reduce((a, b) => a + b)) return null;
  let offset = 0;
  return clips.map(([name], i) => {
    const take = read(data, offset, lengths[i]);
    offset += lengths[i];
    return { name, takes: [take] };
  });
}

export const loadIndustry = () =>
  load(new URL('./recordings/industry.pcm', import.meta.url), industryTakes);
