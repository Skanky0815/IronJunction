import type { LabAsset } from './asset-lab-state';

export const kesselSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'kessel';

export function kesselDefaults(): LabAsset[] {
  return [
    ...['plain', 'cab'].flatMap((key, i) =>
      [Math.PI / 12, 0, Math.PI + Math.PI / 12].map((angle, j) => ({
        id: (i ? 'B' : 'A') + (j + 1),
        kind:
          'wagon:kessel:' + key + ':' + (j * 2 + i) + (j === 1 ? ':side' : ''),
        x: i ? 7 : -7,
        y: -12 + j * 8,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 14, angle: 0 },
  ];
}

export function describeKessel() {
  document.querySelector('.toolbar > span')!.textContent =
    'P · Privatkesselwagen · sechs Lackierungen';
  document.querySelector('footer')!.textContent =
    'A ohne Bremserhaus · 9,20 m · 10,1 t   |   B mit Bremserhaus · 9,90 m · 10,9 t   |   1 Kartenansicht · 2 Seitenporträt · 3 Gegenseite · REF Stellwerk';
}
