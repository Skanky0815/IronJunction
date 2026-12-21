import { bayBaggage } from '../shared/bay-baggage';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const pw4Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pw4';
const views = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Stirnseite',
  rear: 'Andere Stirnseite',
  open: 'Türen offen · Gepäck',
};
export function pw4Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    ['gangway', 'plain', 'postal', 'bay06'].flatMap((v) =>
      Object.entries(views).map(([view, label]) => [
        `pw4:${v}:${view}`,
        {
          label:
            v === 'bay06'
              ? 'Pw4ü Bay 06 · ' + label
              : v === 'postal'
                ? 'Post4ü · Halle 2874 · ' +
                  (view === 'open' ? 'Posttüren offen · Pakete' : label)
                : `${v === 'gangway' ? 'Pw4ü · Faltenbalg' : 'Pw4 · ohne Faltenbalg · Studie'} · ${label}`,
          prefix: 'PW4',
          category: 'vehicle',
          object: { type: 'pw4', variant: `${v}:${view}` },
          vehicle: () => labVehicle(v),
        },
      ]),
    ),
  );
}
function labVehicle(v: string) {
  const key =
    v === 'bay06'
      ? v
      : v === 'postal'
        ? 'post4u'
        : v === 'gangway'
          ? 'pw4u'
          : 'pw4';
  const vehicle = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: 'lab-' + key,
      number:
        v === 'bay06'
          ? bayBaggage.number
          : v === 'postal'
            ? '2874'
            : 'Hannover 05106',
      owner: 'Grafikvorschau',
    },
  );
  return vehicle;
}
export function pw4Defaults(): LabAsset[] {
  return ['gangway', 'plain']
    .flatMap((v, i) => pw4Column(v, i))
    .concat([
      { id: 'REF', kind: 'interlocking', x: 27, y: 10, angle: 0 },
      {
        id: 'C01',
        kind: 'express:c4u:model',
        x: 0,
        y: -20,
        angle: Math.PI / 9,
      },
    ]);
}
function pw4Column(v: string, i: number): LabAsset[] {
  const modes = ['model', 'side', 'opposite', 'front', 'rear', 'open'];
  const rows = [-12, -3, 3, 10, 10, 17];
  return modes.map((mode, j) => ({
    id: `${'AB'[i]}0${j + 1}`,
    kind: `pw4:${v}:${mode}`,
    x: -12 + i * 24 - (mode === 'front' ? 6 : 0),
    y: rows[j],
    angle:
      mode === 'front'
        ? Math.PI / 2
        : mode === 'rear'
          ? -Math.PI / 2
          : ['model', 'open'].includes(mode)
            ? Math.PI / 9
            : 0,
  }));
}
export const pw4Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 64,
    (document.querySelector('#viewport')!.clientHeight - 50) / 45,
  );
export function describePw4() {
  if (!pw4Setup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Pw4ü pr04 · Baukastenentwurf · mit und ohne Faltenbalg';
  document.querySelector('footer')!.textContent =
    'A: mit Faltenbalg · B: ohne Faltenbalg (historische Zuordnung offen). 01 schräg · 02 Seite · 03 Gegenseite · 04/05 Stirnseiten · 06 Türen offen mit Gepäck. 18,59 m LüP und 11,40 m Drehzapfenabstand als vorläufige Arbeitsmaße; eigene Seiten-/Türteilung nach Modellreferenzen. Pw4ü im D-Zug; beide Bauformen kaufbar. Hoheitszeichen auf beiden Schiebetüren. REF: Stellwerk.';
}

export function post4Defaults(): LabAsset[] {
  return [
    {
      id: 'H01',
      kind: 'pw4:postal:model',
      x: -11,
      y: -12,
      angle: Math.PI / 10,
    },
    {
      id: 'H02',
      kind: 'pw4:postal:model',
      x: 11,
      y: -12,
      angle: Math.PI * 1.1,
    },
    { id: 'H03', kind: 'pw4:postal:side', x: -11, y: -3, angle: 0 },
    { id: 'H04', kind: 'pw4:postal:opposite', x: 11, y: -3, angle: 0 },
    { id: 'H05', kind: 'pw4:postal:front', x: -15, y: 5, angle: Math.PI / 2 },
    { id: 'H06', kind: 'pw4:postal:rear', x: -7, y: 5, angle: -Math.PI / 2 },
    { id: 'H07', kind: 'pw4:postal:open', x: -11, y: 14, angle: Math.PI / 12 },
    { id: 'REF', kind: 'interlocking', x: 11, y: 9, angle: 0 },
  ];
}
