import { ESS } from '../shared/esslingen';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { esslingenClass } from '../simulation/beer-class';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const esslingenSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'esslingen';
export function esslingenVehicle() {
  const base = wagonVehicle(esslingenClass, {
    id: 'esslingen-600048',
    number: ESS.number,
    owner: 'Privatwagen',
    administration: 'wuerttemberg',
  });
  return { ...base, facing: 1 as const };
}
export function esslingenCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      ['esslingen', 'Schrägansicht'],
      ['esslingen-side', 'Seitenansicht'],
      ['esslingen-open', 'Doppeltür offen'],
    ].map(([variant, name]) => [
      'nm:' + variant,
      {
        label: 'Esslinger Bierwagen · ' + name,
        prefix: 'ES',
        category: 'vehicle',
        object: { type: 'nm', variant },
        vehicle: esslingenVehicle,
      },
    ]),
  );
}
export function esslingenDefaults(): LabAsset[] {
  return [
    {
      id: 'ES1',
      kind: 'nm:esslingen',
      x: -5.15,
      y: -1.65,
      angle: Math.PI - 0.26,
    },
    { id: 'ES2', kind: 'nm:esslingen-open', x: 5.15, y: -1.65, angle: 0.26 },
    { id: 'ES3', kind: 'nm:esslingen-side', x: -5.15, y: 5.82, angle: Math.PI },
    { id: 'NM1', kind: 'nm:side', x: 5.15, y: 5.82, angle: Math.PI },
  ];
}
export function describeEsslingen() {
  document.querySelector('.toolbar > span')!.textContent =
    'Esslingen · Bierwagen 600048 P';
  document.querySelector('footer')!.textContent =
    'Oben beide Seiten des Entwurfs · Unten links Esslinger, rechts Nm zum Vergleich · 4,20 m Achsstand laut Modellanschrift · 8,80 m über Puffer angenommen';
}
