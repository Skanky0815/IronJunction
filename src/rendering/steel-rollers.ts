import { point as p, type PlacedPart } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { freightPart } from './transfer-gantry';

const bearing = 0x465b55;
const metal = 0x333632;
const radius = 0.16;
export const rollerHeight = 0.68;
const axis = rollerHeight - radius;
const sides = [-1, 1];
const cache = new Map<number, ReturnType<typeof table>>();

function stand(x: number, s: number) {
  const y = 1.19 * s;
  return [
    box(x - 0.18, y - 0.16, 0, 0.36, 0.32, 0.14, 0x928679, 'stone'),
    box(x - 0.091, y - 0.09, 0.14, 0.182, 0.18, 0.31, bearing, 'iron'),
    box(x - 0.13, y - 0.09, 0.44, 0.26, 0.18, 0.16, metal, 'iron'),
    tube(p(x, y, axis), p(x, 1.34 * s, axis), 0.081, 0x716c5c),
  ];
}
function table(l: number) {
  const span = 2 * l + 2.6;
  const n = Math.ceil(span / 1.26);
  const centers = Array.from(
    { length: n },
    (_, i) => -l - 2.6 + ((i + 0.5) * span) / n,
  );
  const shapes = [
    ...sides.map((s) =>
      box(-l - 2.6, s * 1.19 - 0.077, 0.28, span, 0.154, 0.17, bearing, 'iron'),
    ),
    ...centers.flatMap((x) => [
      tube(p(x, -1.13, axis), p(x, 1.13, axis), radius, 0x878a82, 'iron'),
      ...sides.flatMap((s) => stand(x, s)),
    ]),
  ];
  return { shapes, centers };
}
export function rollerRun(
  l: number,
  y: number,
  distance: number,
): PlacedPart[] {
  const track = cachedTable(l);
  const a = distance / radius;

  const at = p(0, y);
  const marks = track.centers.flatMap((x) => [
    tube(
      p(x, 1.344, axis),
      p(x + 0.073 * Math.sin(a), 1.344, axis + 0.073 * Math.cos(a)),
      0.016,
      0xe4c89d,
    ),
    tube(
      p(x + 0.158 * Math.sin(a), -1.11, axis + 0.158 * Math.cos(a)),
      p(x + 0.158 * Math.sin(a), 1.11, axis + 0.158 * Math.cos(a)),
      0.014,
      0x545851,
    ),
  ]);
  return [
    freightPart('rollers', at, track.shapes),
    freightPart('roller-marks', at, marks),
  ];
}

function cachedTable(l: number) {
  const existing = cache.get(l);
  if (existing) return existing;
  const result = table(l);
  cache.set(l, result);
  return result;
}
