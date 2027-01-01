import { bayMixed, mixedKeys, type MixedKey } from '../shared/bay-mixed';
import type { Vehicle } from '../shared/types';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClass } from '../simulation/wagon-classes';
import type { LabAsset } from './asset-lab-state';

export function mixedPreview(key: MixedKey): Vehicle {
  const t = bayMixed[key];
  return wagonVehicle(wagonClass(t.name)!, {
    id: key,
    number: t.number,
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
}
export function mixedDefaults(): LabAsset[] {
  return [
    ...['side', 'model', 'back', 'inside'].flatMap((mode, i) =>
      mixedKeys.map((key, j) => ({
        id: ['N', 'C', 'W'][j] + (i + 1),
        kind: 'local:' + key + ':' + mode,
        x: [-11.65, -0.6, 11.3][j],
        y: [-8.6, -3.65, 3.6, 8.65][i],
        angle: [0, 0.22, Math.PI, -0.19][i],
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 23, y: -5, angle: 0 },
  ];
}
