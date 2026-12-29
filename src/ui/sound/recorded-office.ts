import { decodeClips, load } from './recorded-running';
const clips = [
  ['ledger', 1.18],
  ['page', 0.88],
  ['stamp', 0.45],
  ['pen', 1.46],
  ['telegraph', 1.33],
  ['boxClock', 4],
] as const;
export type OfficeTake = (typeof clips)[number][0];
export const officeTakes = (data: DataView) => decodeClips(data, clips);
export const loadOffice = () =>
  load(new URL('./recordings/office.pcm', import.meta.url), officeTakes);
