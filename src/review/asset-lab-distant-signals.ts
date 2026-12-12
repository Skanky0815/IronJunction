import type { LabAsset, LabPreviewState } from './asset-lab-state';

export const distantSignalsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'distant-signals';
export function distantSignalDefaults(): LabAsset[] {
  const left = (-113 * Math.PI) / 180,
    right = (-67 * Math.PI) / 180;
  return [
    { id: 'V01', kind: 'signal:distant', x: -10, y: -2.2, angle: left },
    { id: 'V02', kind: 'signal:distant', x: -3, y: -2.2, angle: right },
    { id: 'V03', kind: 'signal:distant', x: 4, y: -2.2, angle: left },
    { id: 'V04', kind: 'signal:distant', x: 11, y: -2.2, angle: right },
    { id: 'R01', kind: 'interlocking', x: 0, y: 6, angle: 0 },
  ];
}
export const distantSignalPreviews = (): Record<string, LabPreviewState> => ({
  V03: { elapsed: null, value: 'proceed', swingDirection: 'auto' },
  V04: { elapsed: null, value: 'proceed', swingDirection: 'auto' },
});
