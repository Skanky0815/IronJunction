import type { Box, BoxFace } from './modular/assembly';

export const WAGON_INNER_GRAY = 0x929891;

export function wagonInteriorPlank(shape: Box, inside: BoxFace): Box {
  return {
    ...shape,
    faceStyles: {
      ...shape.faceStyles,
      [inside]: { color: WAGON_INNER_GRAY, material: 'wagonInteriorWood' },
    },
  };
}
