import { bay313Wagon } from '../../test-levels/levels/bay313';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { flatWagonLoad } from '../../rendering/flat-wagon-vehicle';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

export function bay313Editor(cab: boolean): EditorAsset {
  const variant = cab ? 'bay313-cab' : 'bay313';
  const vehicle = (mode: string) => bay313Wagon(cab, mode);
  const preview = (mode: string, door = 0) =>
    placedFlatWagon(variant, flatWagonLoad(vehicle(mode)), 0, door);
  return {
    ...baseAsset(metadata(cab), preview, vehicle),
    partPrefix: 'flat:',
    parts: (mode, _params, state) => preview(mode, state.door),
    anchors: () => ({
      ...flatWagonAnchors(variant),
      ...(cab
        ? { 'brakeman:stand': brakeCabMount(preview('empty'))!.position }
        : {}),
    }),
    states: [{ id: 'door', label: 'Seitentüren', animated: true }],
    figures: {
      'shunter:-1': ['shunter'],
      'shunter:1': ['shunter'],
      ...(cab ? { 'brakeman:stand': ['brakeman'] as ['brakeman'] } : {}),
    },
  };
}

function metadata(cab: boolean) {
  return {
    id: cab ? 'wagen:bay313cab' : 'wagen:bay313',
    label: 'Bayern · O Blatt 313 I ' + (cab ? 'mit' : 'ohne') + ' Bremserhaus',
    mark: 'O',
    category: 'wagen' as const,
    variants: [
      { id: 'empty', label: 'Leer' },
      { id: 'coal', label: 'Kohle' },
    ],
  };
}
