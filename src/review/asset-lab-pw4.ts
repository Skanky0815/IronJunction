import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { PW4 } from '../rendering/pw4-spec';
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
    ['gangway', 'plain'].flatMap((v) =>
      Object.entries(views).map(([view, label]) => [
        `pw4:${v}:${view}`,
        {
          label: `${v === 'gangway' ? 'Pw4ü · Faltenbalg' : 'Pw4 · ohne Faltenbalg · Studie'} · ${label}`,
          prefix: 'PW4',
          category: 'vehicle',
          object: { type: 'pw4', variant: `${v}:${view}` },
          vehicle: () => ({
            ...wagonVehicle(
              wagonClasses.find(
                (c) => c.key === (v === 'gangway' ? 'pw4u' : 'pw4'),
              )!,
              {
                id: 'lab-pw4',
                number: 'Hannover 05106',
                owner: 'Grafikvorschau',
              },
            ),
            length: PW4.length,
          }),
        },
      ]),
    ),
  );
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
