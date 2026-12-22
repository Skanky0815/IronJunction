import { saxonWagon } from '../../test-levels/saxon-wagon';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../rendering/flat-wagon-model';
import { assemblyAnchor } from '../../rendering/modular/assembly';
import { baseAsset } from './editor-base';
import type { EditorAsset } from './editor-assets';

export function sax15Editor(): EditorAsset {
  return {
    ...baseAsset(
      {
        id: 'wagen:sax15',
        label: 'Sachsen · offener 15-t-Wagen',
        mark: '15 t',
        category: 'wagen',
        variants: variants(),
      },
      (variant) => preview(variant, null, {}),
      (variant) =>
        saxonWagon(
          'editor-sax15',
          variant.split('-').at(-1),
          variant.startsWith('grey-'),
        ),
    ),
    partPrefix: 'flat:',
    parts: preview,
    anchors: positions,
    states: [{ id: 'door', label: 'Bremserhaustüren', animated: true }],
    figures: {
      'shunter:-1': ['shunter'],
      'shunter:1': ['shunter'],
      'brakeman:stand': ['brakeman'],
    },
  };
}

const preview: EditorAsset['parts'] = (variant, _params, state) =>
  placedFlatWagon(
    variant.startsWith('grey-') ? 'sax15-grey' : 'sax15',
    variant.endsWith('boards')
      ? 'boards'
      : variant.endsWith('logs')
        ? 'logs'
        : 'empty',
    0,
    state.door ?? 0,
  );

function variants() {
  const loads = {
    empty: 'Leer',
    boards: 'Schnittholz',
    logs: 'Rundholz',
  };
  return ['Rotbraun', 'Grau'].flatMap((color) =>
    Object.entries(loads).map(([load, label]) => ({
      id: (color === 'Grau' ? 'grey-' : '') + load,
      label: color + ' · ' + label,
    })),
  );
}
function positions() {
  const parts = placedFlatWagon('sax15', 'empty');
  return {
    ...flatWagonAnchors('sax15'),
    'brakeman:stand': assemblyAnchor(
      parts,
      'flat:brake-cab-interior',
      'brakeman:stand',
    )!,
  };
}
