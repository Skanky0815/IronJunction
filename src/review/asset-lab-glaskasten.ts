import { ptlTrain } from './asset-lab-dxi';
import type { Definition } from './asset-lab-catalogue';
import { glaskasten } from './glaskasten-preview';
export const glassSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ptl-vergleich';
export function describeGlass() {
  document.querySelector('.toolbar > span')!.textContent =
    'Glaskasten · Bayern 4529 und Altona 6081';
  document.querySelector('footer')!.textContent =
    'PtL 2/2 und preußische T 2 · Schrägansicht und Gegenseite · 7,004 m über Puffer';
}
export function glassDefaults() {
  return ['ptl', 'ptl-preussen'].flatMap((key, i) => {
    const x = i * 8.48 - 4.24;
    return [
      { id: 'A0' + (i + 1), kind: key + ':model', x, y: -3.5, angle: 0.46 },
      { id: 'B0' + (i + 1), kind: key + ':side', x, y: 5, angle: Math.PI },
    ];
  });
}
export function localViews() {
  return {
    model: 'Schrägansicht',
    side: 'Seitenansicht',
    front: 'Front',
    rear: 'Heck',
    cab: 'Führerstand',
    chassis: 'Fahrwerk',
  };
}
export function altonaCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      'ptl-preussen:' + variant,
      {
        label: 'T 2 · Altona 6081 · ' + label,
        prefix: 'ALT-',
        category: 'vehicle',
        object: { type: 'ptl', variant },
        vehicle: () => glaskasten('preussen'),
      },
    ]),
  );
}

export function bavarianDefaults(
  compare: boolean,
  train: boolean,
  front: boolean,
) {
  if (compare)
    return [
      { id: 'S36', kind: 's36:side:green', x: 0, y: -1.1, angle: 0 },
      { id: 'PTL', kind: 'ptl:side', x: 0, y: 5.25, angle: 0 },
    ];
  if (train) return ptlTrain();

  if (front)
    return [
      { id: 'F01', kind: 'ptl:front', x: -3.86, y: 2.1, angle: Math.PI / 2 },
      { id: 'F02', kind: 'ptl:model', x: 1.75, y: 1.8, angle: 0.87 },
    ];
  return [
    { id: 'A01', kind: 'ptl:model', x: -4.24, y: -5.5, angle: 0.46 },
    { id: 'A02', kind: 'ptl:model', x: 4.24, y: -5.5, angle: Math.PI + 0.46 },
    { id: 'B01', kind: 'ptl:side', x: -4.24, y: 2.6, angle: 0 },
    { id: 'B02', kind: 'ptl:side', x: 4.24, y: 2.6, angle: Math.PI },
    { id: 'C01', kind: 'ptl:cab', x: -4.24, y: 7.85, angle: -0.45 },
    { id: 'C02', kind: 'ptl:chassis', x: 4.24, y: 7.85, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 1, angle: 0 },
  ];
}
