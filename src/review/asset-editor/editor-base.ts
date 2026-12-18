import type { PlacedPart } from '../../rendering/modular/assembly';
import type { Vehicle } from '../../shared/types';
import type { EditorAsset } from './editor-assets';
import { WAGON_BUDGET } from './editor-assets';

type Basics = Pick<
  EditorAsset,
  'id' | 'label' | 'mark' | 'category' | 'variants'
>;

export function baseAsset(
  a: Basics,
  parts: ((variant: string) => PlacedPart[]) | null,
  vehicle?: (variant: string) => Vehicle,
): EditorAsset {
  return {
    ...a,
    budget: a.category === 'wagen' ? WAGON_BUDGET : null,
    editable: false,
    available: !!parts,
    editableParts: [],
    partPrefix: '',
    vehicle,
    parts: (variant) => parts?.(variant) ?? [],
    anchors: () => ({}),
    states: [],
    figures: {},
  };
}
