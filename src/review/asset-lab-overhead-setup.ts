import type { LabAsset } from './asset-lab-state';
export const overheadSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'quarry-loading';
export function overheadDefaults(): LabAsset[] {
  return [
    { id: 'VL01', kind: 'quarry:overheadPlant', x: 0, y: 0, angle: 0 },
    { id: 'O01', kind: 'open', x: 0, y: 0, angle: 0 },
    { id: 'T01', kind: 't3', x: -13, y: 0, angle: 0 },
    { id: 'G01', kind: 'g10', x: 13, y: 0, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 13, y: -12, angle: 0 },
  ];
}
export function overheadZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min(
    32,
    Math.max(
      5,
      Math.min((host.clientWidth - 40) / 56, (host.clientHeight - 70) / 36),
    ),
  );
}
