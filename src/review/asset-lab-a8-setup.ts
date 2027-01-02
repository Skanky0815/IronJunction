import { saxA8Numbers, saxA8Wagon } from './saxon-a8';
import { a8Class } from '../rendering/a8-model';
import { standardVariant } from '../simulation/vehicle-variants';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

import { regionalIds, regionalStudy } from './regional-studies';
export const landSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'land-wagen';
const views = [
  ['model', 'Schrägansicht', 0.27, -13],
  ['reverse', 'Gegenseite', Math.PI + 0.27, -6],
  ['side', 'Seitenansicht', 0, 1.5],
  ['open', 'Beide Etagen offen', -0.18, 7.5],
] as const;
const variants = [false, true];
const kind = (cab: boolean, key: string) =>
  'v:' + (cab ? 'cab:' : 'plain:') + key;
export const saxA8Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxv';
export const a8Setup = () =>
  landSetup() ||
  saxA8Setup() ||
  (typeof location !== 'undefined' &&
    ['v', 'a8'].includes(
      new URLSearchParams(location.search).get('setup') ?? '',
    ));

function entry(brakeCab: boolean, key: string, label: string): Definition {
  return {
    label:
      'V · A8 · ' + (brakeCab ? 'mit' : 'ohne') + ' Bremserhaus · ' + label,
    prefix: 'V',
    category: 'vehicle',
    object: { type: 'v', variant: kind(brakeCab, key) },
    vehicle: () =>
      wagonVehicle(
        a8Class(brakeCab),
        {
          id: 'lab-v',
          number: brakeCab ? 'Dresden 18242' : 'Altona 18241',
          owner: 'Baukasten',
          administration: brakeCab ? 'sachsen' : 'preussen',
        },
        { ...standardVariant, brakeCab },
      ),
  };
}
export function a8Catalogue(): Record<string, Definition> {
  const all: Record<string, Definition> = Object.fromEntries(
    variants.flatMap((cab) =>
      views.map(([key, label]) => [kind(cab, key), entry(cab, key, label)]),
    ),
  );
  for (const number of saxA8Numbers) {
    for (const [key, label] of views) {
      const id = 'v:' + number + ':' + key;
      all[id] = {
        label: 'Sachsen · Vemgz ' + number + ' · ' + label,
        prefix: 'V',
        category: 'vehicle',
        object: { type: 'v', variant: id },
        vehicle: () => saxA8Wagon(number),
      };
    }
  }
  addStudies(all);
  return all;
}
export function a8Defaults(): LabAsset[] {
  if (landSetup())
    return [
      ...regionalIds.flatMap((kind, i) =>
        [0, Math.PI + 0.24].map((angle, j) => ({
          id: kind + j,
          kind,
          x: 0,
          y: -10 + i * 12 + j * 5.5,
          angle,
        })),
      ),
      { id: 'REF', kind: 'interlocking', x: 0, y: 16, angle: 0 },
    ];
  return [
    ...variants.flatMap((cab, col) =>
      views.map(([key, , angle, y], i) => ({
        id: (cab ? 'B' : 'A') + (i + 1),
        kind: saxA8Setup()
          ? 'v:' + saxA8Numbers[col] + ':' + key
          : kind(cab, key),
        x: col ? 5.7 : -5.7,
        y,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}
export function describeA8() {
  if (landSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Mecklenburg und Oldenburg';
    document.querySelector('footer')!.textContent =
      'X 4920 · Venmz 16 614 · beide Seiten · REF Stellwerk';
    return;
  }
  if (saxA8Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Vemgz 7086 und 7087 · A8';
    document.querySelector('footer')!.textContent =
      'Beide Seiten, Seitenansicht und offene Ladetüren auf zwei Etagen · REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'A8 · links ohne Bremserhaus (8,25 m) · rechts mit Bremserhaus (8,55 m)';
  document.querySelector('footer')!.textContent =
    'A1–A4 Preußen · B1–B4 Sachsen · Schrägansicht, Gegenseite, Seitenporträt und offene Schiebetüren (Studie) · REF Stellwerk';
}

function addStudies(all: Record<string, Definition>) {
  for (const id of regionalIds)
    all[id] = {
      label: regionalStudy(id).model,
      category: 'vehicle',
      prefix: id === 'mffe4920' ? 'X' : 'V',
      object: {
        type: id === 'mffe4920' ? 'shortWagon' : 'v',
        variant: 'model',
      },
      vehicle: () => regionalStudy(id),
    };
}
