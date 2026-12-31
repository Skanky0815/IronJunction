import { saxA10Numbers, saxA10Wagon } from './saxon-a10';
import {
  OMMK_VARIANTS,
  ommkSpec,
  type OmmkVariant,
} from '../rendering/ommk-spec';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const saxA10Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxa10';
export const ommkSetup = () =>
  saxA10Setup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'ommk');
export function ommkCatalogue(): Record<string, Definition> {
  const result: Record<string, Definition> = Object.fromEntries(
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
  for (const a of saxA10Views()) {
    const [base, v, n] = a.kind.split(':');
    result[a.kind] = {
      ...result[base + ':' + v],
      label: 'Sachsen · Ommk(u) ' + n + ' · ' + result[base + ':' + v].label,
      vehicle: () => saxA10Wagon(n, v.endsWith('Coal') ? 20 : 0),
    };
  }
  return result;
}
function saxA10Views(): LabAsset[] {
  return saxA10Numbers.flatMap((number, i) => {
    const base = saxA10Wagon(number).brakeCab ? 'normalCab' : 'normalPlain';
    return ['', '', 'Coal', 'Open', ''].map((suffix, j) => ({
      id: 'SAX' + i + j,
      kind:
        (j === 1 ? 'ommk-side:' : 'ommk-model:') + base + suffix + ':' + number,
      x: i ? 6 : -6,
      y: -17 + j * 7.5,
      angle: j === 1 ? 0 : j === 4 ? Math.PI + 0.25 : 0.25,
    }));
  });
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
  if (saxA10Setup())
    return [
      ...saxA10Views(),
      { id: 'S01', kind: 'interlocking', x: 18, y: 13, angle: 0 },
    ];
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
  if (saxA10Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Ommk(u) · Bauart A10';
    document.querySelector('footer')!.textContent =
      '47673 mit Bremserhaus · 48083 ohne Handbremse · leer, Profil, Kohle, geöffnet, Gegenseite';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Ommk A10 / Otmmk · 4,50 m Achsstand · Entwurf zur Abnahme';
  document.querySelector('footer')!.textContent =
    'A/B: A10 mit/ohne Haus · C: Otmmk ausschließlich mit Bremserhaus · 01 schräg, 02 seitlich. L Schüttgut · O Türen offen · R vorhandener Omk · S Stellwerk. A10: 9,10/9,80 m LüP, 1,55 m Wände. Otmmk: 9,10 m LüP mit Haus nach Nutzerangabe; 2,15 m Wände vorläufig. Animationsprobe über Stellung/Abspielen; Anker und Maße zeigt Rangierer und Schlusszeichen. Entwurf; Gleisaufstellung im Entwicklungsszenario ommk-kurve.';
}
export function ommkCaption(a: LabAsset) {
  if (a.kind.split(':')[2] && a.id.startsWith('SAX'))
    return 'Ommk(u) ' + a.kind.split(':')[2];
  if (a.id === 'R01') return 'R01 · vorhandener Omk';
  if (a.id === 'S01') return 'S01 · Stellwerk';
  const v = a.kind.split(':')[1] as OmmkVariant;
  return `${a.id} · ${OMMK_VARIANTS[v]}`;
}
