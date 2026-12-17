import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { standardVariant } from '../simulation/vehicle-variants';
import {
  flatWagonSpec,
  type FlatWagonVariant,
} from '../rendering/flat-wagon-spec';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const flatWagonsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'flat-wagons';
const TYPES: FlatWagonVariant[] = ['iid5', 'iid5-cab', 'a11'];
const MODES = {
  model: 'Schrägansicht · leer',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Stirnseite',
  rear: 'Andere Stirnseite',
  boards: 'Bretterladung',
  'boards-low': 'Bretterladung · Teilmenge',
  steel: 'Profilstahl · Formbeispiel',
  logs: 'Rundholz',
  'logs-low': 'Rundholz · Teilmenge',
};
export const flatWagonName = (v: FlatWagonVariant) =>
  v === 'a11'
    ? 'A11 · Schienenwagen'
    : 'II d 5 · ' + (v === 'iid5-cab' ? 'mit Bremserhaus' : 'ohne Bremserhaus');
export function flatWagonsCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    TYPES.flatMap((v) =>
      Object.entries(MODES).map(([mode, label]) => [
        'flat:' + v + ':' + mode,
        {
          label: flatWagonName(v) + ' · ' + label,
          prefix: 'F',
          category: 'vehicle',
          object: { type: 'flatWagon', variant: v + ':' + mode },
          vehicle: () => flatLabVehicle(v),
        },
      ]),
    ),
  );
}
function flatLabVehicle(v: FlatWagonVariant) {
  const s = flatWagonSpec(v);
  return {
    ...wagonVehicle(
      wagonClasses.find(
        (c) => c.key === (s.rail ? 'sml' : s.cab ? 'smlprcab' : 'smlpr'),
      )!,
      {
        id: 'lab-flat',
        number: s.rail ? '34821' : '34711',
        owner: 'Baukasten',
      },
      { ...standardVariant, brakeCab: s.cab },
    ),
    model: FLAT_WAGON_VARIANTS[v].model,
    length: s.length,
  };
}
export function flatWagonsDefaults(): LabAsset[] {
  const rows = ['model', 'side', 'opposite', 'front', 'rear', 'boards'];
  return TYPES.flatMap((v, column) =>
    rows.map((mode, row) => ({
      id: String.fromCharCode(65 + column) + String(row + 1).padStart(2, '0'),
      kind:
        'flat:' + v + ':' + (v === 'a11' && mode === 'boards' ? 'steel' : mode),
      x: (column - 1) * 19,
      y: -17 + row * 7,
      angle:
        mode === 'model' || mode === 'boards'
          ? Math.PI / 10
          : mode === 'opposite'
            ? Math.PI
            : mode === 'front'
              ? Math.PI / 2
              : mode === 'rear'
                ? -Math.PI / 2
                : 0,
    })),
  ).concat([{ id: 'REF', kind: 'interlocking', x: 0, y: 29, angle: 0 }]);
}
export const flatWagonsZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 60) / 59,
    (document.querySelector('#viewport')!.clientHeight - 60) / 54,
  );
export function describeFlatWagons() {
  if (!flatWagonsSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Sml · II d 5 mit/ohne Haus und Schienenwagen A11';
  document.querySelector('footer')!.textContent =
    'A: II d 5 ohne Haus · B: mit Haus · C: A11 ohne Handbremse. 01 Schrägansicht, 02/03 Seiten, 04/05 Stirnseiten, 06 beladen. II d 5: Maße 11,50/12,20 m und 6 m Achsstand vorläufig; A11: 14,40 m, 8 m Achsstand. REF: Stellwerk. Bauteile/Anker über Auswahl prüfen; Gemeinsame Modelle für Lab, Karte und Katalog.';
}
