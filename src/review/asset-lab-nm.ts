import {
  bayCoveredSetup,
  bayCoveredDefaults,
  bayCoveredCatalogue,
} from './asset-lab-bay-covered';
import {
  saxNSetup,
  saxNCatalogue,
  saxNDefaults,
  describeSaxN,
} from './saxon-n';
import { esslingenCatalogue } from './asset-lab-esslingen';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

const views = [
  ['model', 'Schrägansicht', Math.PI / 10],
  ['opposite', 'Gegenseite', 1.1 * Math.PI],
  ['side', 'Seitenporträt', 0],
  ['section', 'Dachschnitt · Eiskasten und Fischkörbe', -Math.PI / 10],
  ['open', 'Entladung', Math.PI / 12],
] as const;
export const nmSetup = () =>
  bayCoveredSetup() ||
  saxNSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'nm');

export function nmCatalogue(): Record<string, Definition> {
  return {
    ...bayCoveredCatalogue(),
    ...esslingenCatalogue(),
    ...saxNCatalogue(),
    ...Object.fromEntries(
      views.map(([key, label]) => [
        'nm:' + key,
        {
          label: 'Nm · Kühlwagen · ' + label,
          prefix: 'NM',
          category: 'vehicle',
          object: { type: 'nm', variant: key },
          vehicle: () =>
            wagonVehicle(
              wagonClasses.find((c) => c.key === 'nm')!,
              {
                id: 'lab-nm',
                number: '18713',
                owner: 'Privatwagen',
              },
            ),
        },
      ]),
    ),
  };
}

export function nmDefaults(): LabAsset[] {
  if (bayCoveredSetup()) return bayCoveredDefaults();
  if (saxNSetup()) return saxNDefaults();
  return [
    ...views.map(([key, , angle], i) => ({
      id: 'NM' + (i + 1),
      kind: 'nm:' + key,
      angle,
      x: i % 2 ? 7 : -7,
      y: -10 + Math.floor(i / 2) * 10,
    })),
    { id: 'REF', kind: 'interlocking', x: 7, y: 10, angle: 0 },
  ];
}

export function describeNm() {
  if (bayCoveredSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · Gk 372 und Nm 276';
    document.querySelector('footer')!.textContent =
      'G · Milchwagen München 81 327   |   N · Lüftungswagen München 45 001   |   1 · Ansicht   2 · Seite   3 · Dachschnitt   4 · Gegenseite   |   REF · Stellwerk';
    return;
  }
  if (saxNSetup()) return describeSaxN();
  document.querySelector('.toolbar > span')!.textContent =
    'Nm · Kühlwagen · Privatwagen 18713';
  document.querySelector('footer')!.textContent =
    'NM1 und NM2 · beide Seiten   |   NM3 · Seitenporträt   |   NM4 · Schnitt mit Eiskasten und Fischkörben   |   NM5 · Entladung   |   REF · Stellwerk   |   8,80 m über Puffer · 4,50 m Achsstand';
}
