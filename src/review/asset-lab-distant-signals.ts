import type { LabAsset, LabPreviewState } from './asset-lab-state';

export const distantSignalsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'distant-signals';
export function distantSignalDefaults(): LabAsset[] {
  return [
    { id: 'V01', kind: 'signal:distant', x: -10, y: -2.2, angle: Math.PI },
    { id: 'V02', kind: 'signal:distant', x: -3, y: -2.2, angle: 0 },
    { id: 'V03', kind: 'signal:distant', x: 4, y: -2.2, angle: Math.PI },
    { id: 'V04', kind: 'signal:distant', x: 11, y: -2.2, angle: 0 },
    { id: 'R01', kind: 'interlocking', x: 0, y: 6, angle: 0 },
  ];
}
export const distantSignalPreviews = (): Record<string, LabPreviewState> => ({
  V03: { elapsed: null, value: 'proceed', swingDirection: 'auto' },
  V04: { elapsed: null, value: 'proceed', swingDirection: 'auto' },
});
