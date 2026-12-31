import { regionalKeys, t3Regions } from '../shared/t3-regional';
import type { T3Region } from '../shared/t3-regional';
import type { Vehicle } from '../shared/types';
import { purchasedVehicle } from '../simulation/procurement';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export function regionalVehicle(id: T3Region): Vehicle {
  return purchasedVehicle({
    id,
    model: t3Regions[id].model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
}
export function regionalCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    regionalKeys.flatMap((id) =>
      ['model', 'side'].map((variant) => [
        id + ':' + variant,
        {
          label:
            t3Regions[id].model +
            ' · ' +
            (variant === 'model' ? 'Kartenansicht' : 'Seitenansicht'),
          prefix: id + '-',
          category: 'vehicle',
          object: { type: 't3', variant },
          vehicle: () => regionalVehicle(id),
        },
      ]),
    ),
  );
}
export function regionalDefaults(): LabAsset[] {
  return [
    ...regionalKeys.flatMap((id, i) => {
      const y = (i * 56 - 93) / 10;
      return [
        { id: id + '-A', kind: id + ':model', x: -11, y, angle: Math.PI / 10 },
        { id: id + '-B', kind: id + ':side', x: 0, y, angle: 0 },
        { id: id + '-C', kind: id + ':model', x: 11, y, angle: Math.PI * 1.1 },
      ];
    }),
    { id: 'S01', kind: 'interlocking', x: 21, y: 1, angle: 0 },
  ];
}
