import { box } from './platform-primitives';
import { ABORT } from './village-outbuildings';
import type { Settlement, TownPaving } from '../levels/scenery';
export function stationWalkShapes({ toilet }: Settlement, plan: TownPaving) {
  const start = plan.toiletWalkFrom;
  const depth =
    toilet && start !== undefined ? toilet.y + ABORT.depth + 2.5 - start : 0;
  return [
    ...(plan.walks ?? []).map(([x, y, w, d]) =>
      box(x, y, 0.02, w, d, 0.1, 0xa1a8a6, 'townPaving'),
    ),
    ...(plan.curbs ?? []).map(([x, y, w, d]) =>
      box(x, y, 0.02, w, d, 0.14, 0x69716e, 'townPaving'),
    ),
    ...(toilet && start !== undefined && depth > 0
      ? [
          box(
            toilet.x - ABORT.width / 2 - 5,
            start,
            0.02,
            ABORT.width + 10,
            depth,
            0.1,
            0xa1a8a6,
            'townPaving',
          ),
        ]
      : []),
  ];
}
