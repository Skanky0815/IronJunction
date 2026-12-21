import type { StreetPlan } from '../levels/road-structures';
import type { Point } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

type Band = {
  left: number;
  right: number;
  z: number;
  color: number;
  start?: number;
  end?: number;
  paved?: boolean;
};
function strip({ axis, grade }: StreetPlan, band: Band) {
  const { left, right, start = 0, end = axis.length, color, z, paved } = band;
  if (
    ![start, end].every(Number.isFinite) ||
    start < 0 ||
    end > axis.length ||
    start >= end
  )
    throw new RangeError('Ungültiger Straßenabschnitt');
  const count = Math.ceil((end - start) / 1.5);
  const at = (i: number, offset: number) => {
    const p = offsetSample(axis, start + ((end - start) * i) / count, offset);
    return point(p.x, p.y, z + (grade?.(p.x, p.y) ?? 0));
  };
  const material = paved ? 'paving' : 'platformStone';
  if (!grade) {
    const edge = (offset: number) =>
      Array.from({ length: count + 1 }, (_, i) => at(i, offset));
    return [
      surface([...edge(left), ...edge(right).reverse()], color, material),
    ];
  }
  return Array.from({ length: count }, (_, i) =>
    surface(
      [at(i, left), at(i + 1, left), at(i + 1, right), at(i, right)],
      color,
      material,
    ),
  );
}
function roadLamp({ x, y }: Point, grade: StreetPlan['grade']) {
  const z = grade?.(x, y) ?? 0;
  const at = (h: number) => point(x, y, h + z);
  const metal = 0x343e38;
  return [
    tube(at(0), at(0.65), 0.17, metal, 'platformIron'),
    tube(at(0.65), at(4), 0.077, metal, 'platformIron'),
    box(x - 0.21, y - 0.21, z + 3.98, 0.42, 0.42, 0.09, metal, 'platformIron'),
    box(x - 0.18, y - 0.18, z + 4.07, 0.36, 0.36, 0.48, 0xe3ce99, 'lampGlass'),
    box(x - 0.26, y - 0.26, z + 4.55, 0.52, 0.52, 0.12, metal, 'platformIron'),
    tube(at(4.67), at(4.86), 0.065, metal, 'platformIron'),
  ];
}

export function streetShapes(plan: StreetPlan) {
  const { width, height, sidewalks, lamps = [], grade } = plan;
  const half = width / 2;
  if (!Number.isFinite(half) || half <= 0)
    throw new RangeError('Ungültige Straßenbreite');
  return [
    ...strip(plan, {
      left: -half,
      right: half,
      z: height,
      color: 0xa69b8a,
      paved: true,
    }),
    ...sidewalks.flatMap((walk) => sidewalk(plan, walk)),
    ...lamps.flatMap((p) => roadLamp(p, grade)),
  ];
}
export function streetParts(plan: StreetPlan): Part[] {
  return [{ id: 'road:street', origin: point(), shapes: streetShapes(plan) }];
}

function sidewalk(plan: StreetPlan, walk: StreetPlan['sidewalks'][number]) {
  const { side, width, start, end } = walk;
  const half = plan.width / 2,
    inner = half - width;
  if (!(width > 0 && inner > 0.11))
    throw new RangeError('Ungültige Gehwegbreite');
  const z = plan.sidewalkHeight ?? plan.height + 0.02;
  const band = (a: number, b: number, z: number, color: number) =>
    strip(plan, { left: side * a, right: side * b, z, color, start, end });
  return [
    ...band(inner, half + 0.02, z, 0x897e70),
    ...band(inner - 0.11, inner + 0.01, z + 0.008, 0xc3b29a),
  ];
}
