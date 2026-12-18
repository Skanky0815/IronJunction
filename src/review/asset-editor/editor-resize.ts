import type { Vec3 } from '../../rendering/modular/assembly';
import { roundParam } from '../../rendering/asset-params';
import type { BoxField, BoxParams } from '../../rendering/asset-params';

export type FixedEdge = 'outer' | 'center' | 'inner';
export type EdgeRule = FixedEdge | 'min' | 'max';
export type Axis = 'x' | 'y' | 'z';
export const FIELD_AXIS: Record<BoxField, Axis> = {
  x: 'x',
  y: 'y',
  z: 'z',
  length: 'x',
  width: 'y',
  height: 'z',
};

export function resizeSpan(
  min: number,
  size: number,
  next: number,
  edge: EdgeRule,
  centre: number,
) {
  if (edge === 'center') return min + (size - next) / 2;
  if (edge === 'min' || edge === 'max')
    return edge === 'min' ? min : min + size - next;
  const maxIsOuter = Math.abs(min + size - centre) > Math.abs(min - centre);
  return (edge === 'outer') === maxIsOuter ? min + size - next : min;
}

export function resizedBox(
  box: BoxParams,
  field: BoxField,
  value: number,
  edge: EdgeRule,
  centre: Vec3,
): BoxParams {
  const axis = FIELD_AXIS[field];
  if (field === axis) return { ...box, [axis]: roundParam(value) };
  const min = resizeSpan(box[axis], box[field], value, edge, centre[axis]);
  return { ...box, [axis]: roundParam(min), [field]: roundParam(value) };
}
