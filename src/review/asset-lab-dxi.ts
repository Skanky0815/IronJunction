import { bayPost, localCars } from '../shared/bay-local-spec';
import { half } from '../rendering/dxi-gear';
import type { LabAsset } from './asset-lab-state';
export const dxiSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'dxi';
export function describeDxi(train: boolean) {
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische D XI · 2021 · Maffei 1898 · 9,288 m';
  document.querySelector('footer')!.textContent = train
    ? 'D XI · PwPostL Bay 06 · CL Bay 06a · beide Fahrtrichtungen'
    : 'D XI · Front und Heck, beide Seiten, Führerstand und Fahrwerk. Radlauf und Versorgung über den Animationstest.';
}
function consist(engineHalf: number): LabAsset[] {
  return [1, -1].flatMap((s) => {
    const { length: l } = localCars.cl06a,
      b = bayPost.length;
    const angle = s > 0 ? 0 : Math.PI,
      y = s > 0 ? -1.35 : 5.25;
    return [
      { id: 'D' + s, kind: 'dxi:side', x: (s * (l + b)) / 2, y, angle },
      {
        id: 'P' + s,
        kind: 'local:pwpostl:side',
        x: s * (l / 2 - engineHalf),
        y,
        angle,
      },
      {
        id: 'C' + s,
        kind: 'local:cl06a:side',
        x: -s * (b / 2 + engineHalf),
        y,
        angle,
      },
    ];
  });
}
export function dxiDefaults(train: boolean, engineHalf = half): LabAsset[] {
  if (train) return consist(engineHalf);
  return [
    { id: 'A1', kind: 'dxi:model', x: -5.34, y: -5.7, angle: 0.46 },
    { id: 'A2', kind: 'dxi:model', x: 5.34, y: -5.7, angle: Math.PI + 0.46 },
    { id: 'B1', kind: 'dxi:side', x: -5.34, y: 2.9, angle: 0 },
    { id: 'B2', kind: 'dxi:side', x: 5.34, y: 2.9, angle: Math.PI },
    { id: 'C1', kind: 'dxi:cab', x: -5.34, y: 8.6, angle: -0.36 },
    { id: 'C2', kind: 'dxi:chassis', x: 5.34, y: 8.6, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 17, y: 1, angle: 0 },
  ];
}

export function ptlTrain(): LabAsset[] {
  return [1, -1].flatMap((s) => {
    const angle = s > 0 ? 0 : Math.PI,
      y = s > 0 ? -1.35 : 5.25;
    return [
      { id: 'L' + s, kind: 'ptl:side', x: s * 11.3, y, angle },
      ...[-9.152, 2.148].map((x, i) => ({
        id: 'C' + s + i,
        kind: 'coach-side:c3',
        x: s * x,
        y,
        angle,
      })),
    ];
  });
}
