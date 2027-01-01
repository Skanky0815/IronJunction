import {
  type P8Region,
  p8TenderPoint,
  raiseTenderPoint,
} from '../shared/p8-geometry';
import { g81TenderLining } from './g81-tender-lining';
import { G81 } from './g81-spec';
import { panelPaint } from './prussian-panel';
import { stripePaint } from './prussian-stripe';

import {
  badenPaint,
  enginePaint,
  mecklenburgPaint,
  oldenburgTenderPaint,
} from './engine-paint';
import type { PlacedPart } from './modular/assembly';

const baden = enginePaint(...badenPaint);
export function p8Finish(parts: PlacedPart[], region: P8Region) {
  if (region === 'preussen') return parts;
  const paint = region === 'oldenburg' ? oldenburgTenderPaint : baden;
  if (region === 'mecklenburg')
    return parts.map((part) => ({
      ...part,
      shapes: mecklenburgShapes(part).map((q) =>
        mecklenburgPaint(part.id.endsWith(':rim'), q),
      ),
    }));
  return parts.map((part) => {
    const rim = part.id.endsWith(':rim');
    const shapes = part.shapes
      .filter((shape) => !panelPaint(shape.color) && !stripePaint(shape.color))
      .map((shape) => paint(rim, shape));
    return { ...part, shapes };
  });
}

function mecklenburgShapes(part: PlacedPart) {
  const shapes =
    part.id === 'p8:tender-lining'
      ? g81TenderLining('single', (p) => raiseTenderPoint(p8TenderPoint(p)))
      : part.shapes;
  return shapes.filter(
    (q) =>
      q.color === G81.lining || (!panelPaint(q.color) && !stripePaint(q.color)),
  );
}
