import { placedDii } from '../../rendering/dii-model';
import { diiAnchors } from '../../rendering/dii-gear';
import { ITV } from '../../shared/itv-geometry';
import { pivotOffset } from '../../rendering/itv-gear';
import { placedItv, itvAnchors } from '../../rendering/itv-model';
import { placedR33 } from '../../rendering/r33-model';
import { r33Anchors } from '../../rendering/r33-gear';
import { placedDxi } from '../../rendering/dxi-model';
import { dxiAnchors } from '../../rendering/dxi-gear';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const preview =
  (place: typeof placedR33): EditorAsset['parts'] =>
  (v, _params, s) =>
    place(0, (s.wheel ?? 0) * 2 * Math.PI, v, {
      water: s.water ?? 0,
      coal: s.coal ?? 0,
      sand: s.sand ?? 0,
      entry: s.entry ?? 0,
      door: s.door ?? 0,
      cleaning: 0,
    });
const variants = [
  { id: 'model', label: 'Gesamtmodell' },
  { id: 'cab', label: 'Führerstand' },
  { id: 'chassis', label: 'Fahrwerk' },
];
export const dxiEditorAsset = () => localEditor('dxi');
export const diiEditorAsset = () => localEditor('dii');
export const r33EditorAsset = () => localEditor('r33');
function localEditor(id: 'dii' | 'dxi' | 'r33'): EditorAsset {
  const dii = id === 'dii',
    r33 = id === 'r33';
  const place = dii ? placedDii : r33 ? placedR33 : placedDxi,
    anchors = dii ? diiAnchors : r33 ? r33Anchors : dxiAnchors;
  return {
    ...baseAsset(
      {
        id: 'lok:' + id,
        category: 'loks',
        label: dii
          ? 'Bayerische D II · 2419'
          : r33
            ? 'Bayerische R 3/3 · 4701'
            : 'Bayerische D XI · 2021',
        mark: dii ? 'D II' : r33 ? 'R 3/3' : 'D XI',
        variants,
      },
      (v) => place(0, 0, v),
    ),
    parts: preview(place),
    anchors: (_params, state) => anchors((state?.wheel ?? 0) * 2 * Math.PI),
    ...localStates(),
    figures: localFigures(),
  };
}

function localStates() {
  return {
    states: [
      { id: 'wheel', label: 'Radlauf', animated: true },
      { id: 'water', label: 'Wasserdeckel', animated: true },
      { id: 'coal', label: 'Kohlenkasten', animated: true },
      { id: 'sand', label: 'Sanddeckel', animated: true },
      { id: 'entry', label: 'Führerhaustüren', animated: true },
      { id: 'door', label: 'Rauchkammertür', animated: true },
    ],
  };
}

const curve = (value = 0) => value * Math.asin(pivotOffset / 85);
export function itvEditorAsset(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'lok:itv',
        label: ITV.model + ' · ' + ITV.serial,
        mark: 'I TV',
        category: 'loks',
        variants,
      },
      (v) => placedItv(0, 0, v),
    ),
    parts: (v, _params, s) =>
      placedItv(0, (s.wheel ?? 0) * 2 * Math.PI, v, curve(s.bend), s),
    anchors: (_params, s) =>
      itvAnchors(curve(s?.bend), (s?.wheel ?? 0) * 2 * Math.PI),
    states: [
      ...localStates().states.filter((s) => s.id !== 'entry'),
      { id: 'bend', label: 'Kurvenlage bis R 85 m', animated: false },
    ],
    figures: {
      'shunter:1': ['shunter'],
      'shunter:-1': ['shunter'],
      'crew:driver': ['driver'],
      'crew:fireman': ['fireman'],
    },
  };
}

function localFigures(): NonNullable<EditorAsset['figures']> {
  return {
    'shunter:1': ['shunter'],
    'shunter:-1': ['shunter'],
    'crew:driver': ['driver'],
    'crew:fireman': ['fireman'],
  };
}
