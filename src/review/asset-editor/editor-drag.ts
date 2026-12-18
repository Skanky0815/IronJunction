import { point } from '../../rendering/modular/assembly';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { BoxField, VariantParams } from '../../rendering/asset-params';
import { PARAM_LIMITS, roundParam } from '../../rendering/asset-params';
import { editField, SIZE_OF, targetValues } from './editor-edit';
import type { Axis, EdgeRule, EditResult, Target } from './editor-edit';
import type { Placements } from './editor-override';
import { withAnchor } from './editor-diff';

export type Handle =
  | { kind: 'body' }
  | { kind: 'face'; axis: Axis; side: -1 | 1 }
  | { kind: 'anchor'; id: string };
export type DragChange = { field: BoxField; value: number; edge: EdgeRule };
const AXES: Axis[] = ['x', 'y', 'z'];

export function snapDelta(metres: number, stepMm: number, free: boolean) {
  const step = (free ? 1 : stepMm) / 1000;
  return roundParam(Math.round(metres / step) * step);
}

export const snapVector = (d: Vec3, stepMm: number, free: boolean) =>
  point(
    snapDelta(d.x, stepMm, free),
    snapDelta(d.y, stepMm, free),
    snapDelta(d.z, stepMm, free),
  );

export function dragChanges(
  values: Record<BoxField, number>,
  handle: Handle,
  delta: Vec3,
): DragChange[] {
  if (handle.kind === 'anchor') return [];
  if (handle.kind === 'body')
    return AXES.filter((a) => delta[a] !== 0).map((a) => ({
      field: a,
      value: roundParam(values[a] + delta[a]),
      edge: 'min',
    }));
  const size = SIZE_OF[handle.axis];
  const next = values[size] + handle.side * delta[handle.axis];
  const value = roundParam(Math.max(PARAM_LIMITS.minSize, next));
  return [{ field: size, value, edge: handle.side > 0 ? 'min' : 'max' }];
}

export function applyDrag(
  params: VariantParams,
  target: Target,
  drag: { handle: Handle; delta: Vec3; centre: Vec3; places?: Placements },
): EditResult & { pending?: DragChange } {
  const values = targetValues(params, target, drag.places);
  if (!values) return { params };
  let result: VariantParams = params;
  for (const change of dragChanges(values, drag.handle, drag.delta)) {
    const edit = editField(
      result,
      target,
      { ...change, centre: drag.centre },
      false,
      drag.places,
    );
    if (edit.needsCopy) return { params, needsCopy: true, pending: change };
    result = edit.params;
  }
  return { params: result };
}

export function dragAnchor(
  params: VariantParams,
  id: string,
  start: Vec3,
  delta: Vec3,
) {
  const at = point(start.x + delta.x, start.y + delta.y, start.z + delta.z);
  return withAnchor(params, id, at);
}
