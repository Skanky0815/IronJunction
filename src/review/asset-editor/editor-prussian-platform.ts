import { placedExpressCoach } from '../../rendering/express-coach-model';
import { withPartOverrides } from '../../rendering/part-overrides';
import type { PrussianVariant } from '../../shared/prussian-three-axle';
import type { EditorAsset } from './editor-assets';

export function platformEditor(
  asset: EditorAsset,
  key: PrussianVariant | 'mffed3i',
): EditorAsset {
  return {
    ...asset,
    states,
    parts: (_variant, _params, s) =>
      placedExpressCoach(key, 0, [0, 0], s.door ?? 0, s.side || 1).filter(
        (p) => !s.inside || !/^express:(roof|clerestory)/.test(p.id),
      ),
    anchors: (params) =>
      withPartOverrides(
        'express',
        params?.overrides ?? {},
        () => placedExpressCoach(key)[0].anchors ?? {},
      ),
    figures: {
      'shunter:-1': ['driver', 'shunter'],
      'shunter:1': ['driver', 'shunter'],
    },
  };
}

const states: EditorAsset['states'] = [
  {
    id: 'side',
    label: 'Türseite',
    options: [
      { value: 0, label: 'Rechts' },
      { value: -1, label: 'Links' },
    ],
  },
  { id: 'door', label: 'Einstiege', animated: true },
  {
    id: 'inside',
    label: 'Dach',
    options: [
      { value: 0, label: 'Mit Dach' },
      { value: 1, label: 'Ohne Dach' },
    ],
  },
];
