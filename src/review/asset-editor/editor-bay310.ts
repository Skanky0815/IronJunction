import { bay310LoadKeys, bay310Loads } from '../../shared/flat-wagon-variants';
import { bay310Wagon } from '../../test-levels/levels/bay310';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const preview = (variant: string, door = 0, mode = 0) => {
  const bulk = bay310LoadKeys[mode - 1];
  return placedFlatWagon(
    variant === 'high' ? 'bay310-high' : 'bay310',
    bulk ? { bulk, fill: 1 } : 'empty',
    0,
    door,
  );
};
const cargoOptions = [
  { value: 0, label: 'Leer' },
  ...bay310LoadKeys.map((key, i) => ({
    value: i + 1,
    label: bay310Loads[key],
  })),
];
export function bay310Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:bay310',
        label: 'Bayern · Offener Güterwagen Blatt 310',
        mark: 'O / Oc',
        category: 'wagen',
        variants: [
          { id: 'low', label: '310 I · 1,10 m' },
          { id: 'high', label: '310 II · 1,35 m' },
        ],
      },
      preview,
      (v) => bay310Wagon(v === 'high'),
    ),
    partPrefix: 'flat:',
    parts: (variant, _params, state) =>
      preview(variant, state.door, state.cargo),
    anchors: () => flatWagonAnchors('bay310'),
    states: [
      { id: 'door', label: 'Ladetüren', animated: true },
      { id: 'cargo', label: 'Ladung', options: cargoOptions },
    ],
    figures: { 'shunter:-1': ['shunter'], 'shunter:1': ['shunter'] },
  };
}
