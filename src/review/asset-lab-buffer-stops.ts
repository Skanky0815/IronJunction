import type { LabAsset } from './asset-lab-state';

export const bufferStopSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'buffer-stops';

export function bufferStopDefaults(): LabAsset[] {
  return [
    { id: 'P01', kind: 'marker:bufferStop', x: -7, y: 0, angle: Math.PI / 2 },
    { id: 'P02', kind: 'marker:bufferStop', x: 7, y: 0, angle: -Math.PI / 2 },
    {
      id: 'P03',
      kind: 'marker:bufferStopBare',
      x: -3,
      y: 5,
      angle: -Math.PI / 8,
    },
    {
      id: 'P04',
      kind: 'marker:bufferStop',
      x: 3,
      y: 5,
      angle: (Math.PI * 7) / 8,
    },
    { id: 'S01', kind: 'interlocking', x: 11, y: 9, angle: 0 },
    { id: 'G01', kind: 'g10', x: -14, y: 0, angle: Math.PI },
  ];
}
