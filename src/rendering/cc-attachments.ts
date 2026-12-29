import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { saxTwo, ccPart, ccDimensions } from './cc-spec';

import type { CcVariant } from './cc-spec';
export function ccTailAnchor(
  end: number,
  side: number,
  variant: CcVariant = 'cc',
) {
  const extra = ccDimensions(variant).extension;
  return point(
    end < 0 ? -8.55 - extra : (saxTwo(variant) ? 8.55 : 7.66) + extra,
    side * 1.35,
    3.26,
  );
}
export function ccTailMount(
  end: number,
  side: number,
  variant: CcVariant = 'cc',
) {
  const p = ccTailAnchor(end, side, variant);
  return point(p.x + end * 0.08, p.y, p.z);
}
export function ccTailHolders(variant: CcVariant = 'cc') {
  return [-1, 1].flatMap((end) =>
    [-1, 1].map((side) => {
      const p = ccTailAnchor(end, side, variant);
      return {
        ...ccPart(
          'tail-holder:' + end + ':' + side,
          [
            box(-0.02, -0.05, -0.065, 0.04, 0.1, 0.13, 0x353c32),
            tube(point(0, 0, 0), point(end * 0.08, 0, 0), 0.018, 0x686b58),
            box(
              end * 0.08 - 0.018,
              -0.045,
              -0.025,
              0.036,
              0.09,
              0.05,
              0x444b3e,
            ),
          ],
          p,
        ),
        anchors: { tail: point(end * 0.08) },
      };
    }),
  );
}
