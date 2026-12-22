import { bay349Wagon } from '../../test-levels/levels/bay349';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

export function bay349Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:bay349',
        label: 'Bayern · R Bay 90 · Blatt 349',
        mark: 'R',
        category: 'wagen',
        variants: [
          { id: 'empty', label: 'Leer' },
          { id: 'logs', label: 'Rundholz' },
          { id: 'boards', label: 'Schnittholz' },
        ],
      },
      (v) =>
        placedFlatWagon('bay349', v === 'boards' || v === 'logs' ? v : 'empty'),
      bay349Wagon,
    ),
    partPrefix: 'flat:',
    anchors: () => flatWagonAnchors('bay349'),
    figures: { 'shunter:-1': ['shunter'], 'shunter:1': ['shunter'] },
  };
}
