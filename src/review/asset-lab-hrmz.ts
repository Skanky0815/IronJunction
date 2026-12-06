import { standardVariant } from '../simulation/vehicle-variants';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const hrmzSetup = () =>
  typeof location !== 'undefined' &&
  ['hrmz', 'hrmz-cab'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const hrmzCabSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'hrmz-cab';
const MODES = {
  empty: 'Einzelwagen · acht Seitenrungen',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Stirnseite',
  rear: 'Andere Stirnseite',
  turned: 'Schemel um 30° gedreht',
  'pair-straight': 'Langholzpaar · Gerade',
  'pair-curve': 'Langholzpaar · Bogen',
  'pair-side': 'Langholzpaar · Seitenansicht',
};
export function hrmzCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [false, true].flatMap((cab) =>
      Object.entries(MODES).map(([mode, label]) => [
        `hrmz:${mode}${cab ? ':cab' : ''}`,
        definitionFor(mode, label, cab),
      ]),
    ),
  );
}
function definitionFor(mode: string, label: string, cab: boolean): Definition {
  return {
    label: `Hrmz · ${cab ? 'mit Bremserhaus · ' : ''}${label}`,
    prefix: 'H',
    category: 'vehicle',
    object: { type: 'hrmz', variant: mode + (cab ? ':cab' : '') },
    vehicle: () =>
      wagonVehicle(
        wagonClasses.find((c) => c.key === (cab ? 'hhcab' : 'hh'))!,
        {
          id: 'lab-hrmz',
          number: 'Magdeburg 100807',
          owner: 'Baukastenentwurf',
        },
        { ...standardVariant, brakeCab: cab },
      ),
  };
}
export function hrmzCabDefaults(): LabAsset[] {
  return hrmzDefaults().map((a) => {
    if (!a.kind.startsWith('hrmz:'))
      return a.id === 'R01' ? { ...a, kind: 'hrmz:empty' } : a;
    return {
      ...a,
      id: a.id.replace(/^A/, 'C').replace(/^B/, 'D'),
      kind: a.kind + ':cab',
    };
  });
}
export function hrmzDefaults(): LabAsset[] {
  return [
    asset('A01', 'empty', -13, -12, Math.PI / 9),
    asset('A02', 'side', -13, -5),
    asset('A03', 'opposite', -13, 0),
    asset('A04', 'front', -16, 7, Math.PI / 2),
    asset('A05', 'rear', -10, 7, -Math.PI / 2),
    asset('A06', 'turned', -13, 15, Math.PI / 9),
    asset('B01', 'pair-straight', 5, -9),
    asset('B02', 'pair-curve', 5, 3),
    asset('B03', 'pair-side', 5, 13),
    { id: 'REF', kind: 'interlocking', x: 23, y: 13, angle: 0 },
    { id: 'R01', kind: 'sml:plain:empty', x: 10, y: -20, angle: Math.PI / 9 },
  ];
}
const asset = (
  id: string,
  mode: string,
  x: number,
  y: number,
  angle = 0,
): LabAsset => ({ id, kind: 'hrmz:' + mode, x, y, angle });
export const hrmzZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 58,
    (document.querySelector('#viewport')!.clientHeight - 50) / 43,
  );
export function describeHrmz() {
  if (!hrmzSetup()) return;
  document.querySelector('.toolbar > span')!.textContent = hrmzCabSetup()
    ? 'Hrmz · mit Bremserhaus · 10,03 m'
    : 'Hrmz · ohne Bremserhaus · 9,30 m';
  document.querySelector('footer')!.textContent = hrmzCabSetup()
    ? 'C01–C06: Wagen mit Bremserhaus, Seiten-/Stirnansichten und gedrehter Schemel. D01: gemischtes Langholzpaar gerade · D02 im Bogen · D03 Seitenansicht. Haus am äußeren Paarende, Rahmen dort um 0,73 m verlängert; Ladefläche und Achsstand bleiben gleich. Schwarzes Brett auf dem Rahmen, beidseitige Tritte. Holzladung am Hausende etwas kürzer. R01: ohne Bremserhaus · REF: Stellwerk. Im Spiel als vollständige HH-Einheit mit einem äußeren Bremserhaus kaufbar.'
    : 'A01: leer mit acht Seitenrungen · A02/03 Seite und Gegenseite · A04/05 Stirnseiten · A06 Schemel gedreht. B01: gemeinsames Langholz gerade · B02: beide Schemel richten sich im Bogen zur selben Ladung aus · B03 Seitenansicht. 9,30 m LüP, 4,50 m Achsstand, 8 × 2,50 m Ladefläche. Im Spiel als vollständige HH-Einheit mit gemeinsamer Langholzladung kaufbar. REF: Stellwerk · R01: vorhandener Sml.';
}
