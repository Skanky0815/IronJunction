import { placedDxi } from '../../rendering/dxi-model';
import { dxiAnchors } from '../../rendering/dxi-gear';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const preview: EditorAsset['parts'] = (v, _params, s) =>
  placedDxi(0, (s.wheel ?? 0) * 2 * Math.PI, v, {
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
export function dxiEditorAsset(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'lok:dxi',
        category: 'loks',
        label: 'Bayerische D XI · 2021',
        mark: 'D XI',
        variants,
      },
      (v) => placedDxi(0, 0, v),
    ),
    parts: preview,
    anchors: (_params, state) => dxiAnchors((state?.wheel ?? 0) * 2 * Math.PI),
    states: [
      { id: 'wheel', label: 'Radlauf', animated: true },
      { id: 'water', label: 'Wasserdeckel', animated: true },
      { id: 'coal', label: 'Kohlenkasten', animated: true },
      { id: 'sand', label: 'Sanddeckel', animated: true },
      { id: 'entry', label: 'Führerhaustüren', animated: true },
      { id: 'door', label: 'Rauchkammertür', animated: true },
    ],
    figures: {
      'shunter:1': ['shunter'],
      'shunter:-1': ['shunter'],
      'crew:driver': ['driver'],
      'crew:fireman': ['fireman'],
    },
  };
}
