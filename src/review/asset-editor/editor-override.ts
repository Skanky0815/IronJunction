import type { PlacedPart, Vec3 } from '../../rendering/modular/assembly';
import type {
  BoxField,
  BoxParams,
  VariantParams,
} from '../../rendering/asset-params';
import { shapeSpan, spanBox } from '../../rendering/modular/shape-override';
import type { PartOverride } from '../../rendering/modular/shape-override';
import { FIELD_AXIS, resizedBox } from './editor-resize';
import type { EdgeRule } from './editor-resize';

export type Placement = {
  key: string;
  position: Vec3;
  angle: number;
  parentAngle: number;
  parent?: string;
  span: BoxParams | null;
};
export type Placements = Map<string, Placement>;
type Change = { field: BoxField; value: number; edge: EdgeRule; centre: Vec3 };

export const rightAngle = (angle: number) =>
  Math.abs(Math.sin(2 * angle)) < 1e-9;
const fine = (v: number) => Math.round(v * 1e6) / 1e6;

export function placementsOf(parts: PlacedPart[]): Placements {
  const byId = new Map(parts.map((p) => [p.id, p]));
  return new Map(
    parts.map((p) => [
      p.id,
      {
        key: p.base ?? p.id,
        position: p.position,
        angle: p.angle,
        parentAngle: byId.get(p.parent ?? '')?.angle ?? p.angle - (p.yaw ?? 0),
        parent: p.parent,
        span: p.shapes.length ? spanBox(shapeSpan(p.shapes)) : null,
      },
    ]),
  );
}

export const editablePlacement = (p: Placement) =>
  !!p.span && rightAngle(p.angle);

const rotate = (v: Vec3, a: number): Vec3 => ({
  x: v.x * Math.cos(a) - v.y * Math.sin(a),
  y: v.x * Math.sin(a) + v.y * Math.cos(a),
  z: v.z,
});

export function worldShift(
  params: VariantParams,
  id: string,
  places: Placements,
) {
  const total = { x: 0, y: 0, z: 0 };
  for (let cur: string | undefined = id; cur; cur = places.get(cur)?.parent) {
    const place = places.get(cur),
      shift = place && params.overrides?.[place.key]?.shift;
    if (!place) break;
    if (!shift) continue;
    const w = rotate(shift, place.parentAngle);
    total.x += w.x;
    total.y += w.y;
    total.z += w.z;
  }
  return total;
}

function current(params: VariantParams, id: string, places: Placements) {
  const place = places.get(id);
  if (!place?.span) return null;
  const s = worldShift(params, id, places),
    p = place.position;
  const position = { x: p.x + s.x, y: p.y + s.y, z: p.z + s.z };
  return { ...place, position, span: place.span };
}

function corners(
  box: BoxParams,
  map: (x: number, y: number) => [number, number],
) {
  const a = map(box.x, box.y),
    b = map(box.x + box.length, box.y + box.width);
  const x = Math.min(a[0], b[0]),
    y = Math.min(a[1], b[1]);
  return { x, y, length: Math.abs(a[0] - b[0]), width: Math.abs(a[1] - b[1]) };
}

export function toWorld(
  box: BoxParams,
  p: Pick<Placement, 'position' | 'angle'>,
): BoxParams {
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle);
  const flat = corners(box, (x, y) => [
    p.position.x + x * c - y * s,
    p.position.y + x * s + y * c,
  ]);
  return { ...flat, z: box.z + p.position.z, height: box.height };
}

export function toLocal(
  box: BoxParams,
  p: Pick<Placement, 'position' | 'angle'>,
): BoxParams {
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle);
  const flat = corners(box, (x, y) => {
    const dx = x - p.position.x,
      dy = y - p.position.y;
    return [dx * c + dy * s, -dx * s + dy * c];
  });
  return { ...flat, z: box.z - p.position.z, height: box.height };
}

export function overrideValues(
  params: VariantParams,
  id: string,
  places: Placements,
) {
  const place = current(params, id, places);
  return place
    ? toWorld(params.overrides?.[place.key]?.box ?? place.span, place)
    : null;
}

const fineVec = (v: Vec3) => ({ x: fine(v.x), y: fine(v.y), z: fine(v.z) });
const fineBox = (b: BoxParams) =>
  Object.fromEntries(
    Object.entries(b).map(([k, v]) => [k, fine(v)]),
  ) as BoxParams;

function moved(
  entry: PartOverride,
  world: BoxParams,
  next: BoxParams,
  place: Placement,
) {
  const d = { x: next.x - world.x, y: next.y - world.y, z: next.z - world.z };
  const local = rotate(d, -place.parentAngle);
  const s = entry.shift ?? { x: 0, y: 0, z: 0 };
  return {
    ...entry,
    shift: fineVec({ x: s.x + local.x, y: s.y + local.y, z: s.z + local.z }),
  };
}

export const canonicalOverride = ({
  shift,
  box,
}: PartOverride): PartOverride => ({
  ...(shift && { shift }),
  ...(box && { box }),
});

export function editOverride(
  params: VariantParams,
  id: string,
  change: Change,
  places: Placements,
): VariantParams {
  const world = overrideValues(params, id, places),
    place = current(params, id, places);
  if (!world || !place) return params;
  const { field, value, edge, centre } = change;
  const next = resizedBox(world, field, value, edge, centre);
  const entry = params.overrides?.[place.key] ?? {};
  const updated =
    FIELD_AXIS[field] === field
      ? moved(entry, world, next, place)
      : { ...entry, box: fineBox(toLocal(next, place)) };
  return {
    ...params,
    overrides: {
      ...params.overrides,
      [place.key]: canonicalOverride(updated),
    },
  };
}
