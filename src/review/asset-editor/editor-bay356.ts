import { bay356Wagon } from '../../test-levels/levels/bay356';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

const preview = (mode: string, door = 0) =>
  placedFlatWagon(
    'bay356',
    mode === 'boards' || mode === 'logs' ? mode : 'empty',
    0,
    door,
  );
export function bay356Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:bay356',
        label: 'Bayern · Sml Blatt 356 mit Bremserhaus',
        mark: 'Sml',
        category: 'wagen',
        variants: [
          { id: 'empty', label: 'Leer' },
          { id: 'logs', label: 'Rundholz' },
          { id: 'boards', label: 'Schnittholz' },
        ],
      },
      preview,
      bay356Wagon,
    ),
    partPrefix: 'flat:',
    parts: (v, _params, state) => preview(v, state.door),
    anchors,
    states: [{ id: 'door', label: 'Bremserhaustüren', animated: true }],
    figures: {
      'shunter:-1': ['shunter'],
      'shunter:1': ['shunter'],
      'brakeman:stand': ['brakeman'],
    },
  };
}

const anchors = () => ({
  ...flatWagonAnchors('bay356'),
  'brakeman:stand': brakeCabMount(preview('empty'))!.position,
});
