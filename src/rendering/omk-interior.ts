import type { Box, BoxFace } from './modular/assembly';
import { box } from './platform-primitives';

export const OMK_INNER_GRAY = 0x929891;
export function omkSidePlanks(x: number, side: number, length: number) {
  const y = side * 1.265 - 0.035;
  return Array.from({ length: 5 }, (_, i) =>
    interiorPlank(
      box(x, y, 1.32 + i * 0.186, length, 0.07, 0.179, 0x965e48, 'wagonWood'),
      side > 0 ? 'yMin' : 'yMax',
    ),
  );
}
export function omkEndPlanks(end: number) {
  const x = end * 3.35 - 0.035;
  return Array.from({ length: 5 }, (_, i) =>
    interiorPlank(
      box(
        x,
        -1.225,
        1.32 + i * 0.186,
        0.07,
        2.45,
        0.179,
        0x965e48,
        'wagonWood',
      ),
      end > 0 ? 'xMin' : 'xMax',
    ),
  );
}
function interiorPlank(shape: Box, inside: BoxFace): Box {
  return {
    ...shape,
    faceStyles: {
      [inside]: { color: OMK_INNER_GRAY, material: 'wagonInteriorWood' },
    },
  };
}
export function omkDoorPanel(x: number, side: number): Box {
  return {
    ...box(x, -0.035, 0, 0.72, 0.07, 0.91, 0x8c5845),
    faceStyles: { [side > 0 ? 'yMin' : 'yMax']: { color: OMK_INNER_GRAY } },
  };
}
export function omkInnerMetal(shape: Box, inside: BoxFace): Box {
  return {
    ...shape,
    faceStyles: { [inside]: { color: 0x747d76 } },
  };
}
