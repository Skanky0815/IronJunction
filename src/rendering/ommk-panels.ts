import { point, type Box, type BoxFace } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { OMMK } from './ommk-spec';
export function ommkWood(
  x: number,
  length: number,
  side: number,
  height: number,
) {
  const rows = Math.round(height / 0.19),
    step = height / rows;
  return Array.from({ length: rows }, (_, i) =>
    interior(
      box(
        x,
        side * 1.395 - 0.035,
        OMMK.floor + i * step,
        length,
        0.07,
        step,
        OMMK.brown,
        'wagonWood',
      ),
      side > 0 ? 'yMin' : 'yMax',
    ),
  );
}
export function interior(shape: Box, face: BoxFace): Box {
  return {
    ...shape,
    faceStyles: {
      [face]: { color: OMMK.inside, material: 'wagonInteriorWood' },
    },
  };
}
export function ommkPost(x: number, side: number, height: number) {
  return [
    box(
      x - 0.045,
      side * 1.45 - 0.035,
      1.18,
      0.09,
      0.07,
      height + 0.13,
      OMMK.iron,
    ),
    ...Array.from({ length: Math.ceil(height / 0.26) }, (_, i) =>
      tube(
        point(x, side * 1.48, 1.35 + i * 0.25),
        point(x, side * 1.494, 1.35 + i * 0.25),
        0.013,
        0xb77b60,
      ),
    ),
  ];
}
export function ommkBrace(a: number, b: number, side: number, top: number) {
  const y = side * 1.49,
    z = 1.5;
  const ps = [
    point(a, y, top - 0.15),
    point(a, y, top - 0.08),
    point(b, y, z + 0.07),
    point(b, y, z),
  ];
  return [surface(ps, OMMK.iron), surface([...ps].reverse(), OMMK.iron)];
}
