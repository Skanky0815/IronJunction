import { bay351Wagon } from '../../test-levels/levels/bay351';
import { bay356Wagon } from '../../test-levels/levels/bay356';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { brakeCabMount } from '../../rendering/brake-cab-interior';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

export function bayBrakeCabEditor(variant: 'bay351' | 'bay356'): EditorAsset {
  const earlier = variant === 'bay356';
  const preview = previewFor(variant);
  const anchors = () => ({
    ...flatWagonAnchors(variant),
    'brakeman:stand': brakeCabMount(preview('empty'))!.position,
  });
  return {
    ...baseAsset(
      metadata(variant),
      preview,
      earlier ? bay356Wagon : bay351Wagon,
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

function metadata(variant: 'bay351' | 'bay356') {
  const earlier = variant === 'bay356';
  return {
    id: 'wagen:' + variant,
    label: earlier
      ? 'Bayern · Sml Blatt 356 mit Bremserhaus'
      : 'Bayern · Rm Bay 01 · Blatt 351',
    mark: earlier ? 'Sml' : 'SmlRu',
    category: 'wagen' as const,
    variants: [
      { id: 'empty', label: 'Leer' },
      { id: 'logs', label: 'Rundholz' },
      { id: 'boards', label: 'Schnittholz' },
    ],
  };
}

function previewFor(variant: 'bay351' | 'bay356') {
  return (mode: string, door = 0) =>
    placedFlatWagon(
      variant,
      mode === 'boards' || mode === 'logs' ? mode : 'empty',
      0,
      door,
    );
}
