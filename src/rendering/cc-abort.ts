import { box } from './platform-primitives';
import { ccWindow } from './cc-window';
import { ccPart } from './cc-spec';
import type { CcCell } from './cc-spec';

export function ccAbort(c: CcCell, side: number) {
  const y = side * 1.4 - 0.045;
  return ccPart('abort:' + side + ':' + c.index, [
    box(c.x - 0.34, y, 1.47, 0.68, 0.09, 0.62, c.color, 'coachPaint'),
    ...[-0.34, 0.24].map((dx) =>
      box(c.x + dx, y, 2.09, 0.1, 0.09, 0.94, c.color, 'coachPaint'),
    ),
    ...ccWindow(c.x - 0.24, side, 0.48, true),
  ]);
}
