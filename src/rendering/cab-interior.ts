import { point } from './modular/assembly';
import type { BoxFace, Part } from './modular/assembly';
import { surface } from './platform-primitives';

type Shape = Part['shapes'][number];
export const CAB_INSIDE = 0xb3ab93;
export const CAB_FLOOR = 0x5b4a36;
const BACKHEAD = 0x2a2c28;

export function paintedInside(shapes: Shape[], face: BoxFace): Shape[] {
  return shapes.map((s) =>
    s.kind === 'box'
      ? { ...s, faceStyles: { ...s.faceStyles, [face]: { color: CAB_INSIDE } } }
      : s,
  );
}

export type Backhead = {
  x: number;
  half: number;
  bottom: number;
  shoulder: number;
  top: number;
};

export function fireboxBackhead({ x, half, bottom, shoulder, top }: Backhead) {
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return point(
      x,
      half * Math.cos(a),
      shoulder + (top - shoulder) * Math.sin(a),
    );
  });
  return surface(
    [point(x, -half, bottom), point(x, half, bottom), ...arc],
    BACKHEAD,
  );
}
