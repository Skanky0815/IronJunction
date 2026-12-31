import { saxonN, type SaxonN } from '../shared/saxon-n';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const saxNSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxn';
export function saxNWagon(style: SaxonN) {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === style.key)!,
    {
      id: 'saxn-' + style.number.split(' ')[0],
      number: style.number,
      administration: 'sachsen',
      owner: style.owner,
    },
  );
}

const views = [
  ['model', 'Schrägansicht'],
  ['side', 'Seitenansicht'],
  ['open', 'Türen offen'],
] as const;
const key = (style: SaxonN, view: string) =>
  'nm:saxn-' + style.number.split(' ')[0] + '-' + view;
export function saxNCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    saxonN.flatMap((style) =>
      views.map(([view, name]) => [
        key(style, view),
        {
          label: 'Sachsen · ' + style.owner + ' ' + style.number + ' · ' + name,
          prefix: 'N',
          category: 'vehicle',
          object: { type: 'nm', variant: view },
          vehicle: () => saxNWagon(style),
        },
      ]),
    ),
  );
}
export function saxNDefaults(): LabAsset[] {
  return [
    ...saxonN.flatMap((style, i) =>
      views.map(([view], j) => ({
        id: 'N' + (i + 1) + (j + 1),
        kind: key(style, view),
        x: i ? 5.7 : -5.7,
        y: -11 + j * 7,
        angle: (i && view !== 'open' ? Math.PI : 0) + (j === 1 ? 0 : 0.35),
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 13, angle: 0 },
  ];
}
export function describeSaxN() {
  document.querySelector('.toolbar > span')!.textContent =
    'Sachsen · Wärmeschutzwagen · 600623 P und HAFLAG 600704 P';
  document.querySelector('footer')!.textContent =
    'N1 · 600623 P  |  N2 · 600704 P  |  Schrägansicht, Gegenseite und offene Ladetüren · Aufbau nach dem Nm';
}
