import type { LabAsset, LabPreviewState } from './asset-lab-state';

export const handSwitchSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'hand-switches';
export const switchLanternSetup = () =>
  typeof location !== 'undefined' &&
  ['switch-lanterns', 'hand-switches'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export function switchLanternDefaults(): LabAsset[] {
  if (handSwitchSetup()) return handSwitchDefaults();
  return [
    { id: 'L01', kind: 'lantern:left', x: -2.5, y: -1.3, angle: 0 },
    { id: 'L02', kind: 'lantern:left', x: -1.5, y: -1.3, angle: 0 },
    { id: 'L03', kind: 'lantern:left', x: -0.5, y: -1.3, angle: Math.PI },
    { id: 'R01', kind: 'lantern:right', x: 0.5, y: -1.3, angle: 0 },
    { id: 'R02', kind: 'lantern:right', x: 1.5, y: -1.3, angle: 0 },
    { id: 'R03', kind: 'lantern:right', x: 2.5, y: -1.3, angle: Math.PI },
    { id: 'B01', kind: 'interlocking', x: 7, y: 6, angle: 0 },
  ];
}
export const switchLanternPreviews = (): Record<string, LabPreviewState> =>
  Object.fromEntries(
    ['L02', 'L03', 'R02', 'R03'].map((id) => [
      id,
      { elapsed: null, value: 'branch', swingDirection: 'auto' },
    ]),
  );

function handSwitchDefaults(): LabAsset[] {
  return [
    { id: 'L01', kind: 'lantern:hand-left', x: -3, y: -1.6, angle: 0 },
    { id: 'L02', kind: 'lantern:hand-left', x: 0, y: -1.6, angle: 0 },
    { id: 'R01', kind: 'lantern:hand-right', x: -3, y: 1.8, angle: 0 },
    { id: 'R02', kind: 'lantern:hand-right', x: 0, y: 1.8, angle: 0 },
    { id: 'B01', kind: 'interlocking', x: 8, y: 6, angle: 0 },
  ];
}
