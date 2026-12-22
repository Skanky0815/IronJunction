import { bay309Wagon } from '../../test-levels/levels/bay309';
import { bay313Wagon } from '../../test-levels/levels/bay313';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { flatWagonLoad } from '../../rendering/flat-wagon-vehicle';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

type Sheet = 'bay309' | 'bay313';
function sheetPosition(mode: string, door: number) {
  return mode === 'covered' ? 1 - door : mode === 'gathered' ? 0 : undefined;
}
export function ostbahnEditor(sheet: Sheet, cab: boolean): EditorAsset {
  const variant = cab ? (`${sheet}-cab` as const) : sheet;
  const wagon = sheet === 'bay309' ? bay309Wagon : bay313Wagon;
  const vehicle = (mode: string) => wagon(cab, mode);
  const preview = (mode: string, door = 0) =>
    placedFlatWagon(
      variant,
      flatWagonLoad(vehicle(mode)),
      0,
      door,
      0,
      sheetPosition(mode, door),
    );
  return {
    ...baseAsset(metadata(sheet, cab), preview, vehicle),
    partPrefix: 'flat:',
    parts: (mode, _params, state) => preview(mode, state.door),
    anchors: () => ({
      ...flatWagonAnchors(variant),
      ...(cab
        ? { 'brakeman:stand': brakeCabMount(preview('empty'))!.position }
        : {}),
    }),
    states: [{ id: 'door', label: 'Seitentüren', animated: true }],
    figures: crew(cab),
  };
}

function metadata(sheet: Sheet, cab: boolean) {
  return {
    id: 'wagen:' + sheet + (cab ? 'cab' : ''),
    label:
      'Bayern · O Blatt ' +
      (sheet === 'bay309' ? '309 ' : '313 I ') +
      (cab ? 'mit' : 'ohne') +
      ' Bremserhaus',
    mark: 'O',
    category: 'wagen' as const,
    variants: [
      { id: 'empty', label: 'Leer' },
      { id: 'coal', label: 'Kohle' },
      ...(sheet === 'bay309'
        ? [
            { id: 'gravel', label: 'Schotter' },
            { id: 'covered', label: 'Kohle mit Plane' },
            { id: 'gathered', label: 'Leer · Plane gerafft' },
          ]
        : []),
    ],
  };
}

function crew(cab: boolean): EditorAsset['figures'] {
  return {
    'shunter:-1': ['shunter'],
    'shunter:1': ['shunter'],
    ...(cab ? { 'brakeman:stand': ['brakeman'] as ['brakeman'] } : {}),
  };
}
