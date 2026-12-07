import {
  OMMK_VARIANTS,
  ommkSpec,
  type OmmkVariant,
} from '../rendering/ommk-spec';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const ommkSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ommk';
export function ommkCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(OMMK_VARIANTS).flatMap(([v, label]) =>
      [false, true].map((side) => [
        `${side ? 'ommk-side' : 'ommk-model'}:${v}`,
        {
          label: `${v.startsWith('high') ? '' : 'Ommk · '}${label}${side ? ' · Seitenansicht' : ''}`,
          prefix: 'OMM',
          category: 'vehicle',
          object: { type: 'ommk', variant: v },
          vehicle: () => labVehicle(v as OmmkVariant),
        },
      ]),
    ),
  );
}
function labVehicle(v: OmmkVariant) {
  const spec = ommkSpec(v),
    c = wagonClasses.find((c) => c.key === (spec.high ? 'otmmk' : 'ommk'))!;
  return {
    ...wagonVehicle(
      c,
      {
        id: 'lab-ommk',
        number: spec.high ? 'Kattowitz 33231' : 'Essen 349782',
        owner: 'Grafikvorschau',
      },
      { brakeCab: spec.cab, livery: 'standard', weathering: 0 },
    ),
    length: spec.length,
  };
}
export function ommkDefaults(): LabAsset[] {
  const variants = ['normalCab', 'normalPlain', 'highCab'];
  const primary = variants.flatMap((v, i) => [
    asset(`${'ABCD'[i]}01`, v, -18 + i * 12, -12, false),
    asset(`${'ABCD'[i]}02`, v, -18 + i * 12, -3, true),
  ]);
  return [
    ...primary,
    asset('L01', 'normalCabCoal', 6, 6, false),
    asset('L02', 'highCabCoal', 18, 6, false),
    ...(['Coke', 'Ore', 'Sand', 'Beets'] as const).map((load, i) =>
      asset(`L0${i + 3}`, `normalCab${load}`, -18 + i * 12, 24, false),
    ),
    asset('O01', 'normalCabOpen', -18, 15, false),
    asset('O02', 'normalPlainOpen', -6, 15, false),
    { id: 'R01', kind: 'omk-model:cab', x: 6, y: 15, angle: Math.PI / 9 },
    { id: 'S01', kind: 'interlocking', x: 18, y: 15, angle: 0 },
  ];
}
function asset(
  id: string,
  v: string,
  x: number,
  y: number,
  side: boolean,
): LabAsset {
  return {
    id,
    kind: `${side ? 'ommk-side' : 'ommk-model'}:${v}`,
    x,
    y,
    angle: side ? 0 : Math.PI / 9,
  };
}
export const ommkZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 60) / 55,
    (document.querySelector('#viewport')!.clientHeight - 60) / 48,
  );
export function describeOmmk() {
  if (!ommkSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Ommk A10 / Otmmk · 4,50 m Achsstand · Entwurf zur Abnahme';
  document.querySelector('footer')!.textContent =
    'A/B: A10 mit/ohne Haus · C: Otmmk ausschließlich mit Bremserhaus · 01 schräg, 02 seitlich. L Schüttgut · O Türen offen · R vorhandener Omk · S Stellwerk. A10: 9,10/9,80 m LüP, 1,55 m Wände. Otmmk: 9,10 m LüP mit Haus nach Nutzerangabe; 2,15 m Wände vorläufig. Animationsprobe über Stellung/Abspielen; Anker und Maße zeigt Rangierer und Schlusszeichen. Entwurf; Gleisaufstellung im Entwicklungsszenario ommk-kurve.';
}
export function ommkCaption(a: LabAsset) {
  if (a.id === 'R01') return 'R01 · vorhandener Omk';
  if (a.id === 'S01') return 'S01 · Stellwerk';
  const v = a.kind.split(':')[1] as OmmkVariant;
  return `${a.id} · ${OMMK_VARIANTS[v]}`;
}
