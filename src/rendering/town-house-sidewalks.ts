import type { Settlement, Town } from '../levels/scenery';
import { stationPavingShapes } from './town-house-station-paving';
import { urbanGroundShapes } from './town-house-urban-ground';
import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
const PAVING = 0xa1a8a6,
  CURB = 0x69716e;
export function townSidewalkParts(plan: Settlement, data: Town): Part[] {
  const { paving } = data;
  if (!paving) return [];
  const shapes = [
    ...data.rows.flatMap(blockSidewalk),
    ...urbanGroundShapes(data),
    ...stationPavingShapes(plan, paving),
    ...(paving.corners ?? []).map((outline) =>
      surface(
        outline.map((p) => point(p.x, p.y, 0.12)),
        PAVING,
        'townPaving',
      ),
    ),
  ];
  return shapes.length
    ? [{ id: 'town-sidewalks', origin: point(), shapes }]
    : [];
}
function blockSidewalk({
  x,
  y,
  count,
  dx,
  dy = 0,
  angle,
}: Town['rows'][number]): Part['shapes'] {
  if (count < 1) return [];
  const end = x + (count - 1) * dx;
  if (!dy && (angle === 0 || angle === Math.PI)) {
    const left = Math.min(x, end) - 5.8,
      width = Math.abs(end - x) + 11.6;
    const front = y + (angle === 0 ? 4.2 : -6.7);
    return [
      box(left, front, 0.02, width, 2.5, 0.1, PAVING, 'townPaving'),
      box(
        left,
        angle === 0 ? front + 2.36 : front,
        0.02,
        width,
        0.14,
        0.14,
        CURB,
        'townPaving',
      ),
    ];
  }
  return angledWalk(x, y, count, dx, dy, angle);
}
function angledWalk(
  x: number,
  y: number,
  count: number,
  dx: number,
  dy: number,
  angle: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const length = (count - 1) * (dx * c + dy * s);
  const a = Math.min(0, length) - 5.8,
    b = Math.max(0, length) + 5.8;
  const at = (u: number, v: number, z: number) =>
    point(x + u * c - v * s, y + u * s + v * c, z);
  const band = (v: number, z: number, color: number) =>
    surface(
      [at(a, v, z), at(b, v, z), at(b, 6.7, z), at(a, 6.7, z)],
      color,
      'townPaving',
    );
  return [band(4.2, 0.12, PAVING), band(6.56, 0.16, CURB)];
}
