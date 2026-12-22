import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { placedBay339, bay339Anchors } from '../../rendering/bay339';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';
export function bay339Editor(cab: boolean): EditorAsset {
  return {
    ...baseAsset(metadata(cab), (v) => placedBay339(v === 'stowed', 0, 0, cab)),
    partPrefix: 'bay339:',
    anchors: () => ({
      ...bay339Anchors(cab),
      ...(cab
        ? {
            'brakeman:stand': brakeCabMount(placedBay339(false, 0, 0, true))!
              .position,
          }
        : {}),
    }),
    parts: (v, _params, state) =>
      placedBay339(
        v === 'stowed',
        ((state.bolster ?? 0) * Math.PI) / 6,
        0,
        cab,
      ),
    states: [{ id: 'bolster', label: 'Drehschemel', animated: true }],
    figures: {
      ...(cab ? { 'brakeman:stand': ['brakeman'] as ['brakeman'] } : {}),
      'shunter:-1': ['shunter'],
      'shunter:1': ['shunter'],
    },
  };
}

function metadata(cab: boolean) {
  return {
    id: cab ? 'wagen:bay339cab' : 'wagen:bay339',
    label:
      'Bayern · Hrz · Blatt 339 ' + (cab ? 'mit' : 'ohne') + ' Bremserhaus',
    mark: 'Hrz',
    category: 'wagen' as const,
    variants: [
      { id: 'empty', label: 'Mit acht Kipfen' },
      { id: 'stowed', label: 'Ohne Kipfen' },
    ],
  };
}
