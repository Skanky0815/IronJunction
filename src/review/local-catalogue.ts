import { localModels as localCars } from '../shared/bay-local-spec';
import type { Definition } from './asset-lab-catalogue';
const modes = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  back: 'Gegenseite',
  inside: 'Innenraum',
};
export function localCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      ...(Object.keys(localCars) as (keyof typeof localCars)[]),
      'gwl' as const,
      'pwpostl' as const,
    ].flatMap((key) =>
      Object.entries(modes).map(([mode, title]) => [
        'local:' + key + ':' + mode,
        {
          label:
            (key === 'gwl'
              ? 'GwL Bay 96'
              : key === 'pwpostl'
                ? 'PwPostL Bay 06'
                : localCars[key].name) +
            ' · ' +
            title,
          prefix: 'L',
          category: 'vehicle',
          object: { type: 'local', variant: key + ':' + mode },
        },
      ]),
    ),
  );
}
