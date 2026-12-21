import { beerVehicle } from './beer-vehicle';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const beerSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bierwagen';
export function beerCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    ['plain', 'cab', 'plain:side', 'cab:side'].map((variant) => [
      'bierwagen:' + variant,
      {
        label:
          'Bayern · Bierwagen · Eisaufsatz ' +
          (variant.startsWith('cab') ? 'mit' : 'ohne') +
          ' Bremserhaus' +
          (variant.endsWith(':side') ? ' · Profil' : ''),
        prefix: 'BI',
        category: 'vehicle',
        object: { type: 'bierwagen', variant },
        vehicle: () => beerVehicle(variant.startsWith('cab'), 1),
      },
    ]),
  );
}
export function beerDefaults(): LabAsset[] {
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
  document.querySelector('.toolbar > span')!.textContent =
    'Bayern · Bierwagen mit Eisaufsatz';
  document.querySelector('footer')!.textContent =
    'Oben Schrägansicht · unten Gegenseite im Profil · Beide mit Eisaufsatz. Entwürfe mit angenäherten Maßen und fiktiven Anschriften.';
}
