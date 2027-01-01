import { topfTypes, bareTopfTypes } from '../../shared/topf';
import { placedTopf } from '../../rendering/topf-model';
import { topfVehicle } from '../../test-levels/topf-vehicle';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const variants = [...topfTypes, ...bareTopfTypes];
const spec = (id: string) => variants.find((t) => t.id === id)!;
export function topfEditor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:topf',
        label: 'Bayern und Pfalz · P · Säuretopfwagen',
        mark: 'P',
        category: 'wagen',
        variants: variants.map((t) => ({ id: t.id, label: t.model })),
      },
      (id) => placedTopf(spec(id)),
      (id) => topfVehicle(spec(id)),
    ),
    partPrefix: 'topf:',
    figures: { 'shunter:-1': ['shunter'], 'shunter:1': ['shunter'] },
  };
}
