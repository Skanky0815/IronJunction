import { point } from '../../rendering/modular/assembly';
import type { Vec3 } from '../../rendering/modular/assembly';
import { roundParam } from '../../rendering/asset-params';
import type {
  AddedPart,
  BoxField,
  BoxParams,
  VariantParams,
} from '../../rendering/asset-params';
import { addedPartShapes } from '../../rendering/added-parts';
import { scaleShapes, shapesBounds } from './editor-shapes';

export type FixedEdge = 'outer' | 'center' | 'inner';
export type EdgeRule = FixedEdge | 'min' | 'max';
export type Axis = 'x' | 'y' | 'z';
export type Target =
  { kind: 'param'; key: string } | { kind: 'added'; id: string };
export const FIELD_AXIS: Record<BoxField, Axis> = {
  x: 'x',
  y: 'y',
  z: 'z',
  length: 'x',
  width: 'y',
  height: 'z',
};
export const SIZE_OF: Record<Axis, BoxField> = {
  x: 'length',
  y: 'width',
  z: 'height',
};
export type EditResult = { params: VariantParams; needsCopy?: boolean };

export function targetOf(
  asset: { editableParts: string[]; partPrefix: string; editable: boolean },
  partId: string | null,
): Target | null {
  if (!partId || !asset.editable) return null;
  if (asset.editableParts.includes(partId))
    return { kind: 'param', key: partId.slice(asset.partPrefix.length) };
  const added = `${asset.partPrefix}added:`;
  return partId.startsWith(added)
    ? { kind: 'added', id: partId.slice(added.length) }
    : null;
}

export const addedById = (params: VariantParams, id: string) =>
  params.added.find((a) => a.id === id) ?? null;

export function addedValues(part: AddedPart): BoxParams {
  const { origin } = part,
    source = part.source;
  if (source.kind === 'box' || source.kind === 'cylinder')
    return {
      ...origin,
      length: source.size.x,
      width: source.size.y,
      height: source.size.z,
    };
  const b = shapesBounds(addedPartShapes(source));
  return {
    ...origin,
    length: b.max.x - b.min.x,
    width: b.max.y - b.min.y,
    height: b.max.z - b.min.z,
  };
}

export function targetValues(
  params: VariantParams,
  target: Target,
): BoxParams | null {
  if (target.kind === 'param') return params.parts[target.key] ?? null;
  const part = addedById(params, target.id);
  return part ? addedValues(part) : null;
}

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

export const withParamPart = (
  params: VariantParams,
  key: string,
  box: BoxParams,
): VariantParams => ({ ...params, parts: { ...params.parts, [key]: box } });

export const withAdded = (
  params: VariantParams,
  part: AddedPart,
): VariantParams => ({
  ...params,
  added: params.added.map((a) => (a.id === part.id ? part : a)),
});

function primitiveResize(
  part: AddedPart,
  axis: Axis,
  value: number,
  min: number,
): AddedPart {
  const source = part.source;
  if (source.kind !== 'box' && source.kind !== 'cylinder') return part;
  const size = { ...source.size, [axis]: roundParam(value) };
  const origin = { ...part.origin, [axis]: roundParam(min) };
  return { ...part, origin, source: { ...source, size } };
}

function shapeResize(
  part: AddedPart,
  axis: Axis,
  value: number,
  edge: EdgeRule,
  centre: Vec3,
): AddedPart {
  if (part.source.kind !== 'link' && part.source.kind !== 'copy') return part;
  const shapes = addedPartShapes(part.source),
    b = shapesBounds(shapes);
  const size = b.max[axis] - b.min[axis];
  const worldMin = part.origin[axis] + b.min[axis];
  const min = resizeSpan(worldMin, size, value, edge, centre[axis]);
  const k = { ...point(1, 1, 1), [axis]: value / size };
  const origin = { ...part.origin, [axis]: roundParam(min - b.min[axis]) };
  const copy = scaleShapes(shapes, k, b.min);
  return {
    ...part,
    origin,
    source: { kind: 'copy', ref: part.source.ref, shapes: copy },
  };
}

export function resizedAdded(
  part: AddedPart,
  field: BoxField,
  value: number,
  edge: EdgeRule,
  centre: Vec3,
): AddedPart {
  const axis = FIELD_AXIS[field];
  if (field === axis)
    return { ...part, origin: { ...part.origin, [axis]: roundParam(value) } };
  if (part.source.kind === 'link' || part.source.kind === 'copy')
    return shapeResize(part, axis, value, edge, centre);
  const v = addedValues(part);
  const min = resizeSpan(v[axis], v[field], value, edge, centre[axis]);
  return primitiveResize(part, axis, value, min);
}

export function editField(
  params: VariantParams,
  target: Target,
  change: { field: BoxField; value: number; edge: EdgeRule; centre: Vec3 },
  allowCopy = false,
): EditResult {
  const { field, value, edge, centre } = change;
  if (target.kind === 'param') {
    const box = params.parts[target.key];
    if (!box) return { params };
    return {
      params: withParamPart(
        params,
        target.key,
        resizedBox(box, field, value, edge, centre),
      ),
    };
  }
  const part = addedById(params, target.id);
  if (!part) return { params };
  const resize = FIELD_AXIS[field] !== field;
  if (resize && part.source.kind === 'link' && !allowCopy)
    return { params, needsCopy: true };
  return {
    params: withAdded(params, resizedAdded(part, field, value, edge, centre)),
  };
}
