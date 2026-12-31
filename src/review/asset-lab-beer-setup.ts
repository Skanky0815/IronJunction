import { feldVehicle, beerVehicle } from './beer-vehicle';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const feldSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxbeer';
export const beerSetup = () =>
  feldSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'bierwagen');
export function beerCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    ['cab-feld', 'cab-feld:side', 'plain', 'cab', 'plain:side', 'cab:side'].map(
      (variant) => [
        'bierwagen:' + variant,
        {
          label: variant.startsWith('cab-feld')
            ? 'Sachsen · Feldschlößchen 7249' +
              (variant.endsWith(':side') ? ' · Profil' : '')
            : 'Bayern · Bierwagen · Eisaufsatz ' +
              (variant.startsWith('cab') ? 'mit' : 'ohne') +
              ' Bremserhaus' +
              (variant.endsWith(':side') ? ' · Profil' : ''),
          prefix: 'BI',
          category: 'vehicle',
          object: { type: 'bierwagen', variant },
          vehicle: variant.startsWith('cab-feld')
            ? feldVehicle
            : () => beerVehicle(variant.startsWith('cab'), 1),
        },
      ],
    ),
  );
}
export function beerDefaults(): LabAsset[] {
  if (feldSetup())
    return [
      { id: 'BI1', kind: 'bierwagen:cab-feld', x: -5, y: -1.6, angle: -0.24 },
      {
        id: 'BI2',
        kind: 'bierwagen:cab-feld',
        x: 5,
        y: -1.6,
        angle: Math.PI - 0.24,
      },
      { id: 'BI3', kind: 'bierwagen:cab-feld:side', x: -5, y: 5.82, angle: 0 },
      { id: 'REF', kind: 'interlocking', x: 5, y: 5.5, angle: 0 },
    ];
  return [
    { id: 'BI1', kind: 'bierwagen:plain', x: -5.15, y: -1.65, angle: -0.22 },
    { id: 'BI2', kind: 'bierwagen:cab', x: 4.95, y: -1.65, angle: -0.22 },
    {
      id: 'BI3',
      kind: 'bierwagen:plain:side',
      x: -5.15,
      y: 5.82,
      angle: Math.PI,
    },
    { id: 'BI4', kind: 'bierwagen:cab:side', x: 4.95, y: 5.82, angle: Math.PI },
  ];
}
export function beerZoom() {
  const v = document.querySelector('#viewport')!;
  return Math.min((v.clientWidth - 38) / 20.8, (v.clientHeight - 24) / 13.2);
}
export function describeBeer() {
  document.querySelector('.toolbar > span')!.textContent = feldSetup()
    ? 'Sachsen · Feldschlößchen Dresden 7249'
    : 'Bayern · Bierwagen mit Eisaufsatz';
  document.querySelector('footer')!.textContent = feldSetup()
    ? 'Bierwagen 7249 · Entwurf mit angenäherten Maßen und Anschriften'
    : 'Oben Schrägansicht · unten Gegenseite im Profil · Beide mit Eisaufsatz. Entwürfe mit angenäherten Maßen und fiktiven Anschriften.';
}
