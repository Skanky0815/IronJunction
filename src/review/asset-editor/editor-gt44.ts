import { GT44 } from '../../shared/gt44-geometry';
import { placedGt44 } from '../../rendering/gt44-model';
import { gt44Anchors } from '../../rendering/gt44-gear';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const curve = (value = 0) => (value * GT44.spacing) / 180;
export function gt44EditorAsset(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'lok:gt44',
        category: 'loks',
        label: GT44.model + ' · ' + GT44.serial,
        mark: 'Gt 2×4/4',
        variants: [
          { id: 'model', label: 'Gesamtmodell' },
          { id: 'chassis', label: 'Fahrwerk' },
        ],
      },
      (v) => placedGt44(0, 0, v),
    ),
    parts: (v, _params, s) =>
      placedGt44(0, (s.wheel ?? 0) * 2 * Math.PI, v, curve(s.bend)),
    anchors: (_params, s) =>
      gt44Anchors((s?.wheel ?? 0) * 2 * Math.PI, curve(s?.bend)),
    states: [
      { id: 'wheel', label: 'Radlauf', animated: true },
      { id: 'bend', label: 'Vorderes Triebwerk bis R 180 m', animated: false },
    ],
  };
}
