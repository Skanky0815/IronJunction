import { point as p, type Part } from './modular/assembly';
import { LOCO_PAINT as c } from './loco-paint';
export { g12 } from '../shared/g12-geometry';
import { earlyDrop } from '../shared/g12-geometry';
export { earlyDrop, earlyDeckTop } from '../shared/g12-geometry';
export function lowerBody(w: Part): Part {
  return { ...w, origin: { ...w.origin, z: w.origin.z - earlyDrop } };
}
export const cabFrameTop = 1.63;
export const ironBlack = 0x1b1b1d;
export const sides = [-1, 1];
export function part(
  id: string,
  shapes: Part['shapes'],
  parent = 'engine',
  anchors?: Part['anchors'],
): Part {
  return {
    id: 'g12:' + id,
    parent: 'g12:' + parent,
    origin: p(),
    anchors,
    shapes: shapes.map((s) =>
      !s.material && Object.values(c).includes(s.color) && s.color !== c.motion
        ? { ...s, material: 'locomotivePaint' }
        : s,
    ),
  };
}
