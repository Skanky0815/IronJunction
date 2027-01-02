import { mffeWagon } from '../mffe';
import { elOqrWagon } from '../el-oqr';
import { elGmWagon } from '../el-gm';
import {
  sax416Wagon,
  sax322Wagon,
  earlyGmWagon,
  saxGmWagon,
  sax316Wagon,
  sax349Wagon,
  sax447Wagon,
  sax484Wagon,
} from '../sax447';
import { kaiserstuhlWagon } from '../kaiserstuhl';
import { bay309Wagon } from '../../test-levels/levels/bay309';
import { baySheetWagon } from '../bay-sheets';
import { bay313Wagon } from '../../test-levels/levels/bay313';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { flatWagonLoad } from '../../rendering/flat-wagon-vehicle';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

type Sheet =
  | 'mffeg'
  | 'mffen'
  | 'sax416'
  | 'sax322'
  | 'sax316gm98'
  | 'sax316gm00'
  | 'eloqr'
  | 'elgm'
  | 'sax316gm'
  | 'sax316'
  | 'sax349'
  | 'sax484'
  | 'sax447'
  | 'seg'
  | 'bay309'
  | 'bay258'
  | 'bay301'
  | 'bay313';
function sheetPosition(mode: string, door: number) {
  return mode === 'covered' ? 1 - door : mode === 'gathered' ? 0 : undefined;
}
function sheetVariant(sheet: Sheet, cab: boolean) {
  return sheet === 'sax316gm98' || sheet === 'sax316gm00'
    ? sheet
    : cab
      ? (`${sheet}-cab` as const)
      : sheet;
}
export function ostbahnEditor(sheet: Sheet, cab: boolean): EditorAsset {
  const variant = sheetVariant(sheet, cab);
  const wagon = wagonFactories[sheet];
  const vehicle = (mode: string) => wagon(cab, mode);
  const preview = (mode: string, door = 0) =>
    placedFlatWagon(
      variant,
      flatWagonLoad(vehicle(mode)),
      0,
      door,
      0,
      sheetPosition(mode, door),
    );
  return {
    ...baseAsset(metadata(sheet, cab), preview, vehicle),
    partPrefix: 'flat:',
    parts: (mode, _params, state) => preview(mode, state.door),
    anchors: () => ({
      ...flatWagonAnchors(variant),
      ...(cab
        ? { 'brakeman:stand': brakeCabMount(preview('empty'))!.position }
        : {}),
    }),
    states: panelStates(sheet),
    figures: crew(cab),
  };
}

function metadata(sheet: Sheet, cab: boolean) {
  return {
    id: 'wagen:' + sheet + (cab ? 'cab' : ''),
    label: sheetLabel(sheet, cab),
    mark:
      sheet === 'mffen'
        ? 'N'
        : /^(mffeg|bay258|elgm|sax(316(?:gm(?:98|00)?)?|322|349))$/.test(sheet)
          ? 'G'
          : 'O',
    category: 'wagen' as const,
    variants: sheetOptions(sheet),
  };
}
function sheetOptions(sheet: Sheet) {
  return [
    { id: 'empty', label: 'Leer' },
    ...(sheet === 'sax484' ? [{ id: 'coke', label: 'Koks' }] : []),
    ...(/^(mffeg|bay258|elgm|sax(316(?:gm(?:98|00)?)?|322|349))$/.test(sheet)
      ? [
          { id: 'crates', label: 'Stückgut' },
          { id: 'potatoes', label: 'Kartoffeln' },
          { id: 'grain', label: 'Getreidesäcke' },
        ]
      : sheet === 'mffen'
        ? [
            { id: 'milk', label: 'Rohmilch' },
            { id: 'fish', label: 'Seefisch' },
          ]
        : sheet === 'bay301'
          ? [{ id: 'cattle', label: 'Vieh' }]
          : [{ id: 'coal', label: 'Kohle' }]),
    ...(sheet === 'bay309'
      ? [
          { id: 'gravel', label: 'Schotter' },
          { id: 'covered', label: 'Kohle mit Plane' },
          { id: 'gathered', label: 'Leer · Plane gerafft' },
        ]
      : []),
  ];
}

function crew(cab: boolean): EditorAsset['figures'] {
  return {
    'shunter:-1': ['shunter'],
    'shunter:1': ['shunter'],
    ...(cab ? { 'brakeman:stand': ['brakeman'] as ['brakeman'] } : {}),
  };
}

const wagonFactories = {
  mffeg: (cab: boolean, mode: string) =>
    mffeWagon(cab ? 'mffeg-cab' : 'mffeg', mode),
  mffen: (cab: boolean, mode: string) =>
    mffeWagon(cab ? 'mffen-cab' : 'mffen', mode),
  sax416: sax416Wagon,
  sax322: sax322Wagon,
  sax316gm98: (_cab: boolean, mode: string) => earlyGmWagon(true, mode),
  sax316gm00: (_cab: boolean, mode: string) => earlyGmWagon(false, mode),
  eloqr: elOqrWagon,
  elgm: elGmWagon,
  sax316gm: saxGmWagon,
  sax316: sax316Wagon,
  sax349: sax349Wagon,
  sax484: sax484Wagon,
  sax447: sax447Wagon,
  seg: kaiserstuhlWagon,
  bay309: bay309Wagon,
  bay258: (cab: boolean, mode: string) =>
    baySheetWagon(cab ? 'bay258-cab' : 'bay258', mode),
  bay301: (cab: boolean, mode: string) =>
    baySheetWagon(cab ? 'bay301-cab' : 'bay301', mode),
  bay313: bay313Wagon,
};

function sheetLabel(sheet: Sheet, cab: boolean) {
  if (/^(mffeg|mffen|bay258|bay301)$/.test(sheet))
    return wagonFactories[sheet](cab, 'empty').model;
  if (sheet === 'sax416')
    return 'Sachsen · O3 Nr. 416 ' + (cab ? 'mit Bremserhaus' : 'ungebremst');
  if (sheet === 'sax322')
    return 'Sachsen · G2 Nr. 322 ' + (cab ? 'mit Bremserhaus' : 'ungebremst');
  if (sheet === 'sax316gm98' || sheet === 'sax316gm00')
    return earlyGmWagon(sheet === 'sax316gm98').model;
  if (sheet === 'eloqr') return elOqrWagon(cab).model;
  if (sheet === 'elgm') return elGmWagon(cab).model;
  if (sheet === 'sax316gm') return 'Sachsen · Gm ' + (cab ? '70208' : '18417');
  if (sheet === 'sax316')
    return 'Sachsen · G3 Nr. 316 ' + (cab ? 'mit Bremserhaus' : 'ungebremst');
  if (sheet === 'sax349')
    return (
      'Sachsen · Gedeckter Wagen Nr. 349 ' +
      (cab ? 'mit Bremsersitz' : 'ungebremst')
    );
  return sheet === 'sax447' || sheet === 'sax484'
    ? (sheet === 'sax484'
        ? 'Sachsen · Kokswagen Nr. 484 '
        : 'Sachsen · O2 Nr. 447 ') + (cab ? 'mit Bremsersitz' : 'ungebremst')
    : (sheet === 'seg'
        ? 'Baden · Kaiserstuhlbahn '
        : 'Bayern · O Blatt ' + (sheet === 'bay309' ? '309 ' : '313 I ')) +
        (cab ? 'mit' : 'ohne') +
        ' Bremserhaus';
}

function panelStates(sheet: Sheet) {
  return [
    {
      id: 'door',
      label: sheet === 'eloqr' ? 'Bordwände abnehmen' : 'Seitentüren',
      animated: true,
    },
  ];
}
