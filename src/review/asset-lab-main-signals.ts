import type { LabAsset, LabPreviewState } from './asset-lab-state';
export const mainSignalsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'main-signals';
export function mainSignalDefaults(): LabAsset[] {
  const left = (-113 * Math.PI) / 180,
    right = (-67 * Math.PI) / 180;
  return [
    { id: 'A01', kind: 'signal:semaphore1', x: -11, y: -2.2, angle: left },
    { id: 'A02', kind: 'signal:semaphore1', x: -4, y: -2.2, angle: right },
    { id: 'B01', kind: 'signal:semaphore2', x: 3, y: -2.2, angle: left },
    { id: 'B02', kind: 'signal:semaphore2', x: 10, y: -2.2, angle: right },
    { id: 'R01', kind: 'interlocking', x: 0, y: 5, angle: 0 },
  ];
}

export const mainSignalPreviews = (): Record<string, LabPreviewState> => ({
  A02: { elapsed: null, value: 'proceed', swingDirection: 'auto' },
  B02: { elapsed: null, value: 'diverging', swingDirection: 'auto' },
});

export function mainSignalZoom() {
  const width = document.querySelector('#viewport')?.clientWidth ?? 1000;
  return Math.min(28, Math.max(12, Math.floor((width - 100) / 28)));
}
