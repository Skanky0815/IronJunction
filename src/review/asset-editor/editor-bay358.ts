import { bay358Wagon } from '../../test-levels/levels/bay358';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

export function bay358Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:bay358',
        label: 'Bayern · Plattformwagen Blatt 358 I',
        mark: 'Sml',
        category: 'wagen',
        variants: [
          { id: 'empty', label: 'Leer' },
          { id: 'logs', label: 'Rundholz' },
          { id: 'boards', label: 'Schnittholz' },
        ],
      },
      (v) =>
        placedFlatWagon('bay358', v === 'boards' || v === 'logs' ? v : 'empty'),
      bay358Wagon,
    ),
    partPrefix: 'flat:',
    anchors: () => flatWagonAnchors('bay358'),
    figures: { 'shunter:-1': ['shunter'], 'shunter:1': ['shunter'] },
  };
}
