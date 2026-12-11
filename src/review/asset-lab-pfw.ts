import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { PFW_GEOMETRY as G } from '../shared/pfw-geometry';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const pfwSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pfw';
export const PFW_VIEWS = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Bremserende',
  rear: 'Andere Stirnseite',
  closed: 'Pferdeluken geschlossen',
  open: 'Türen offen',
  back: 'Schrägansicht Gegenseite',
};
const ANGLES: Record<string, number> = {
  side: 0,
  opposite: Math.PI,
  front: Math.PI / 2,
  rear: -Math.PI / 2,
  back: Math.PI + Math.PI / 10,
};
export function pfwCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(PFW_VIEWS).map(([view, label]) => [
      'pfw:' + view,
      {
        label: 'Gnfwl · Pferdewagen · ' + label,
        prefix: 'PF',
        category: 'vehicle',
        object: { type: 'pfw', variant: view },
        vehicle: () =>
          wagonVehicle(
            wagonClasses.find((c) => c.key === 'pfw')!,
            {
              id: 'lab-pfw',
              number: G.number,
              owner: 'Baukasten',
            },
          ),
      },
    ]),
  );
}
export function pfwDefaults(): LabAsset[] {
  return Object.keys(PFW_VIEWS)
    .map((view, row) => ({
      id: 'A' + String(row + 1).padStart(2, '0'),
      kind: 'pfw:' + view,
      x: row % 2 ? 9 : -9,
      y: -17 + Math.floor(row / 2) * 9,
      angle: ANGLES[view] ?? Math.PI / 10,
    }))
    .concat([
      { id: 'REF', kind: 'interlocking', x: 9, y: 19, angle: 0 },
      { id: 'REF2', kind: 'iic13:model', x: -9, y: 29, angle: Math.PI / 10 },
    ]);
}
export function describePfw() {
  document.querySelector('.toolbar > span')!.textContent =
    'Gnfwl · Pferdewagen, dreiachsig, preußisch-hessisch · Bremserhaus';
  document.querySelector('footer')!.textContent =
    'A01–A08: schräg, Seite, Gegenseite, beide Stirnseiten, Pferdeluken geschlossen, schräg von der Gegenseite und Türen offen. REF Stellwerk, REF2 II c 13 als Größenvergleich. Maße nach Zeichnung: LüP 10,20 m, Rahmen 8,90 m, Kasten 8,50 m, Bremserhaus 0,76 m, Achsen bei −3/0/+3 m.';
}
