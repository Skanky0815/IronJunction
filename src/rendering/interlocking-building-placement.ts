import { networkLevel } from '../levels/catalog';
import type { InterlockingBuilding } from '../levels/interlocking-buildings';
import { groundLevel } from '../simulation/track-height';
import type { Interlocking, Point, Network } from '../shared/types';
import {
  point,
  project,
  assemblyAnchor,
  viewAngle,
  viewElevation,
  heightOffset,
} from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { placedSignalBoxParts } from './signal-box-model';
import { placedBlockPostParts } from './block-post-model';

export function placeBuilding(origin: Point, spec: InterlockingBuilding) {
  const { variant, dx = 0, dy = 0, angle = 0 } = spec;
  const p = { x: origin.x + dx, y: origin.y + dy, angle };
  return variant === 'steep' || variant === 'complete'
    ? { ...p, kind: 'block-post' as const, variant }
    : { ...p, kind: 'signal-box' as const, variant };
}

export function interlockingBuildingPlacement(n: Network, box: Interlocking) {
  const specs = networkLevel(n)?.map.interlockingBuildings;
  const spec =
    specs && Object.hasOwn(specs, box.id) ? specs[box.id] : undefined;
  return placeBuilding(box.point, spec ?? { variant: 'compact' });
}

type Placement = ReturnType<typeof placeBuilding>;
function parts(p: Placement) {
  return p.kind === 'block-post'
    ? placedBlockPostParts(p.angle, p.variant === 'steep')
    : placedSignalBoxParts(p.variant, p.angle);
}

function localBounds(p: Placement) {
  const points = assemblyFaces(parts(p)).flatMap((f) => f.points.map(project));
  const xs = points.map((v) => v.x),
    ys = points.map((v) => v.y);
  const x = Math.min(...xs) - 0.3,
    y = Math.min(...ys) - 0.3;
  return {
    x,
    y,
    width: Math.max(...xs) - x + 0.3,
    height: Math.max(...ys) - y + 0.3,
  };
}

const cache = new Map<string, ReturnType<typeof localBounds>>();
let camera = '';
function boundsAt(p: Placement) {
  const view = viewAngle() + ':' + viewElevation();
  if (camera !== view) {
    cache.clear();
    camera = view;
  }
  const key = p.variant + ':' + p.angle;
  let bounds = cache.get(key);
  if (!bounds) {
    bounds = localBounds(p);
    cache.set(key, bounds);
  }
  return { ...bounds, x: bounds.x + p.x, y: bounds.y + p.y };
}

export function interlockingGroundBounds(n: Network, box: Interlocking) {
  return boundsAt(interlockingBuildingPlacement(n, box));
}

export function interlockingBuildingBounds(n: Network, box: Interlocking) {
  const p = interlockingBuildingPlacement(n, box),
    b = boundsAt(p),
    offset = heightOffset(groundLevel(n, p));
  return { ...b, x: b.x + offset.x, y: b.y + offset.y };
}

export function interlockingWirePoint(n: Network, box: Interlocking) {
  const p = interlockingBuildingPlacement(n, box);
  const q = project(assemblyAnchor(parts(p), p.kind, 'wireOutlet') ?? point());
  return { x: p.x + q.x, y: p.y + q.y };
}

export function containsInterlockingBuilding(
  n: Network,
  box: Interlocking,
  p: Point,
) {
  const b = interlockingBuildingBounds(n, box);
  return (
    p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height
  );
}

export function interlockingNameplatePoint(n: Network, box: Interlocking) {
  const p = interlockingBuildingPlacement(n, box);
  return { x: p.x, y: p.y + 3.2, z: groundLevel(n, p) };
}

export function interlockingFocusPoint(n: Network, box: Interlocking) {
  const b = interlockingBuildingBounds(n, box);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
