import { decodeClips, load } from './recorded-running';

const clips = [
  ['tongue', 0.74],
  ['wire', 1.86],
  ['arm', 0.69],
  ['gate', 6],
  ['frog', 0.23],
  ['steel', 4],
] as const;

const handClips = [
  ['handBranch', 1.1],
  ['handStraight', 1.1],
] as const;

export type LineTake = (typeof clips | typeof handClips)[number][0];
export const handSwitchTakes = (data: DataView) => decodeClips(data, handClips);
export const loadHandSwitch = () =>
  load(
    new URL('./recordings/hand-switch.pcm', import.meta.url),
    handSwitchTakes,
  );
export const lineTakes = (data: DataView) => decodeClips(data, clips);
export const loadLine = () =>
  load(new URL('./recordings/line.pcm', import.meta.url), lineTakes);
