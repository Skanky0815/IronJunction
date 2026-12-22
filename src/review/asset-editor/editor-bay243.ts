import { BAY243 } from '../../shared/bay243';
import { bay243Anchors, placedBay243 } from '../../rendering/bay243';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';
export function bay243Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:bay243',
        label: BAY243.model,
        mark: 'Pg',
        category: 'wagen',
        variants: [{ id: 'standard', label: '1906' }],
      },
      () => placedBay243(),
    ),
    partPrefix: 'bay243:',
    anchors: () => ({
      ...bay243Anchors(),
      'brakeman:stand': brakeCabMount(placedBay243())!.position,
    }),
    figures: {
      'brakeman:stand': ['brakeman'],
      'shunter:-1': ['shunter'],
      'shunter:1': ['shunter'],
    },
  };
}
