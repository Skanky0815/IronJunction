import { Matrix } from '../scene';
import type { MaterialFrame } from './material-frame';
export { materialFrame, type MaterialFrame } from './material-frame';
export function materialMatrix(
  frame: MaterialFrame,
  textureWidth: number,
  textureHeight: number,
) {
  const sx = 2 / textureWidth,
    sy = 2 / textureHeight;
  return new Matrix(
    frame.u.x * sx,
    frame.u.y * sx,
    frame.v.x * sy,
    frame.v.y * sy,
    frame.origin.x,
    frame.origin.y,
  );
}
