import { QUARRY_VARIANTS } from '../rendering/quarry-model';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const quarrySetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'quarry';
export function quarryZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min(
    20,
    Math.max(
      5,
      Math.min((host.clientWidth - 40) / 66, (host.clientHeight - 70) / 36),
    ),
  );
}
export function quarryCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(QUARRY_VARIANTS).map(([variant, label]) => [
      `quarry:${variant}`,
      {
        label: `Schotterwerk · ${label}`,
        prefix: 'ST',
        category: 'scenery',
        object: { type: 'quarry', variant },
      },
    ]),
  );
}
export function quarryDefaults(): LabAsset[] {
  return [
    { id: 'ST01', kind: 'quarry:complete', x: -5, y: -9, angle: 0 },
    { id: 'Q01', kind: 'quarry', x: -5, y: 10, angle: 0 },
    { id: 'SW01', kind: 'signal-box:standard', x: 24, y: -8, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 24, y: 9, angle: 0 },
    { id: 'O01', kind: 'open', x: -5, y: 0, angle: 0 },
  ];
}
