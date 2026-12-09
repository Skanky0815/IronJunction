import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { IIC13_GEOMETRY as G } from '../shared/iic13-geometry';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const iic13Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'iic13';
export const IIC13_VIEWS = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Bremserende',
  rear: 'Andere Stirnseite',
  loaded: 'Schiebetür offen · Kisten',
  back: 'Schrägansicht Gegenseite',
};
const ANGLES: Record<string, number> = {
  side: 0,
  opposite: Math.PI,
  front: Math.PI / 2,
  rear: -Math.PI / 2,
  back: Math.PI + Math.PI / 10,
};
export function iic13Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(IIC13_VIEWS).map(([view, label]) => [
      'iic13:' + view,
      {
        label: 'G · II c 13 · ' + label,
        prefix: 'IIC',
        category: 'vehicle',
        object: { type: 'iic13', variant: view },
        vehicle: () =>
          wagonVehicle(
            wagonClasses.find((c) => c.key === 'iic13')!,
            {
              id: 'lab-iic13',
              number: G.number,
              owner: 'Baukasten',
            },
          ),
      },
    ]),
  );
}
export function iic13Defaults(): LabAsset[] {
  return Object.keys(IIC13_VIEWS)
    .map((view, row) => ({
      id: 'A' + String(row + 1).padStart(2, '0'),
      kind: 'iic13:' + view,
      x: row % 2 ? 9 : -9,
      y: -17 + Math.floor(row / 2) * 9,
      angle: ANGLES[view] ?? Math.PI / 10,
    }))
    .concat([
      { id: 'REF', kind: 'interlocking', x: 9, y: 19, angle: 0 },
      {
        id: 'REF2',
        kind: 'g10-model:closed',
        x: -9,
        y: 29,
        angle: Math.PI / 10,
      },
      { id: 'REF3', kind: 'gml:cab:model', x: 9, y: 29, angle: Math.PI / 10 },
    ]);
}
export function describeIic13() {
  document.querySelector('.toolbar > span')!.textContent =
    'II c 13 · Dreiachsiger gedeckter Güterwagen · Bremserhaus';
  document.querySelector('footer')!.textContent =
    'A01–A07: schräg, Seite, Gegenseite, beide Stirnseiten, offene Schiebetür mit Kisten und schräg von der Gegenseite. REF Stellwerk, REF2 G (A2) und REF3 Gml mit Haus als Größenvergleich. Annahmen: Kasten 10,0 m, LüP 11,96 m, Achsen bei −3,4/0/+3,4 m (Achsstand 6,8 m), Bremserhaus wie G.';
}
