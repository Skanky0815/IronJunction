import { panelPaint } from './prussian-panel';
import { stripePaint } from './prussian-stripe';

import { badenPaint, enginePaint } from './engine-paint';
import type { PlacedPart } from './modular/assembly';

const paint = enginePaint(...badenPaint);
export function p8Finish(parts: PlacedPart[], baden: boolean) {
  if (!baden) return parts;
  return parts.map((part) => {
    const rim = part.id.endsWith(':rim');
    const shapes = part.shapes
      .filter((shape) => !panelPaint(shape.color) && !stripePaint(shape.color))
      .map((shape) => paint(rim, shape));
    return { ...part, shapes };
  });
}
