import type { LabAsset } from './asset-lab-state';
export const signalsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'signals';
export function signalDefaults(): LabAsset[] {
  return [
    { id: 'B01', kind: 'interlocking', x: 0, y: 6, angle: 0 },
    { id: 'L01', kind: 'signal:groundLow', x: -9, y: -2.2, angle: 0 },
    { id: 'L02', kind: 'signal:groundLow', x: -3, y: -2.2, angle: Math.PI },
    { id: 'M01', kind: 'signal:groundMast', x: 3, y: -2.2, angle: 0 },
    { id: 'M02', kind: 'signal:groundMast', x: 9, y: -2.2, angle: Math.PI },
  ];
}
