import { BAY339_STEP } from '../shared/bay339';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { brakeCabInterior, brakeCabGlass } from './brake-cab-interior';

const sides = [-1, 1],
  green = 0x38553f,
  trim = 0x233429,
  iron = 0x303731,
  edge = 0x585e53;
const center = BAY339_STEP.x,
  halfWidth = 0.57;
export function bay339Cab(): Part[] {
  const part = (name: string, shapes: Part['shapes']) => ({
    id: 'bay339:' + name,
    parent: 'bay339',
    origin: point(center, 0, 1.31),
    shapes,
  });
  return [
    part('cab-base', base()),
    part(
      'cab',
      sides.flatMap((d) => [...endWall(d), ...door(d)]),
    ),
    part('cab-roof', roof()),
    part('cab-steps', sides.flatMap(steps)),
    part('handbrake', brake()),
    interior(),
  ];
}
function base() {
  return [
    box(-0.325, -1.25, -0.085, 0.66, 2.5, 0.085, green, 'coachPaint'),
    ...sides.flatMap((d) => [
      box(-0.165, d * 1.16 - 0.024, -0.35, 0.405, 0.048, 0.265, iron),
      ...[-0.35, -0.111].map((z) =>
        box(-0.165, d * 1.205 - 0.074, z, 0.405, 0.148, 0.026, edge),
      ),
    ]),
    box(-0.165, -0.13, -0.315, 0.405, 0.26, 0.155, iron),
  ];
}
function endWall(d: number) {
  const x = d * 0.291;
  const panel = (y: number, z: number, width: number, height: number) =>
    box(x - 0.02, y, z, 0.04, width, height, green, 'coachPaint');
  return [
    panel(-halfWidth, 0, 2 * halfWidth, 1.27),
    panel(-halfWidth, 1.72, 2 * halfWidth, 0.18),
    ...[0.025, 1.19, 1.854].map((z) =>
      box(x - 0.033, -halfWidth, z, 0.066, 2 * halfWidth, 0.046, trim),
    ),
    ...sides.flatMap((s) => [
      panel(s > 0 ? 0.125 : -halfWidth, 1.27, halfWidth - 0.125, 0.45),
      box(
        x - 0.034,
        s * (halfWidth - 0.035) - 0.035,
        0,
        0.068,
        0.07,
        1.87,
        trim,
      ),
      box(x - 0.032, s * 0.14 - 0.016, 1.24, 0.064, 0.032, 0.51, trim),
    ]),
    ...[1.255, 1.495, 1.735].map((z) =>
      box(x - 0.032, -0.125, z - 0.015, 0.064, 0.25, 0.03, trim),
    ),
    ...brakeCabGlass(point(x, -0.125, 1.27), 0.25, 0.45, 'x'),
  ];
}
function door(d: number) {
  const y = d * (halfWidth - 0.02);
  return [
    box(-0.27, y - 0.02, 0, 0.54, 0.04, 1.08, green, 'coachPaint'),
    box(-0.27, y - 0.02, 1.704, 0.54, 0.04, 0.196, green, 'coachPaint'),
    ...sides.map((s) => box(s * 0.233, y - 0.028, 0, 0.074, 0.056, 1.9, trim)),
    ...[0.08, 1.043, 1.694, 1.844].map((z) =>
      box(-0.215, y - 0.027, z, 0.43, 0.054, 0.037, trim),
    ),
    ...brakeCabGlass(point(-0.196, y, 1.08), 0.392, 0.624, 'y'),
    ...[0.25, 1.52].map((z) =>
      box(0.155, y + d * 0.033 - 0.009, z, 0.137, 0.018, 0.049, iron),
    ),
    tube(
      point(-0.181, d * (halfWidth + 0.026), 0.95),
      point(-0.063, d * (halfWidth + 0.026), 0.95),
      0.018,
      0xb19861,
    ),
  ];
}
const roofAt = (x: number, y: number, dz = 0) =>
  point(x, y, 1.953 - 0.053 * (y / halfWidth) ** 2 + dz);
function roof() {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i - 4) * 0.16,
      b = a + 0.16;
    return [
      surface(
        [roofAt(-0.37, a), roofAt(0.37, a), roofAt(0.37, b), roofAt(-0.37, b)],
        0x353934,
      ),
      ...sides.flatMap((d) => fascia(d, a, b)),
    ];
  }).flat();
}
function fascia(d: number, a: number, b: number) {
  const x = d * 0.37,
    y = d * 0.291;
  return [
    surface(
      [roofAt(x, a), roofAt(x, b), roofAt(x, b, -0.046), roofAt(x, a, -0.046)],
      iron,
    ),
    surface(
      [roofAt(y, a), roofAt(y, b), point(y, b, 1.868), point(y, a, 1.868)],
      green,
      'coachPaint',
    ),
  ];
}
function steps(d: number) {
  const y = d * BAY339_STEP.y;
  return [
    ...[BAY339_STEP.z, 0.983, 1.29].map((z) =>
      box(
        -0.255,
        y - 0.113,
        z - 1.355,
        0.51,
        0.226,
        0.045,
        0x675d48,
        'platformWeatheredWood',
      ),
    ),
    ...sides.flatMap((s) => rails(s, d, y)),
  ];
}
function rails(s: number, d: number, y: number) {
  const x = s * 0.214;
  return [
    tube(point(x, d * 1.12, -0.2), point(x, y, -0.19), 0.024, iron),
    tube(point(x, y, -0.66), point(x, y, 0), 0.025, iron),
    tube(
      point(s * 0.278, d * 1.21, -0.02),
      point(s * 0.278, d * 1.21, 0.98),
      0.018,
      iron,
    ),
    ...[0.08, 0.98].map((z) =>
      tube(
        point(s * 0.278, d * halfWidth, z),
        point(s * 0.278, d * 1.21, z),
        0.018,
        iron,
      ),
    ),
  ];
}
function brake() {
  return [
    tube(point(0.21, 0, -0.58), point(0.21, 0, 0.91), 0.03, iron),
    tube(point(0.21, -0.19, 0.91), point(0.21, 0.19, 0.91), 0.022, edge),
    tube(point(0.21, 0.19, 0.91), point(0.21, 0.19, 1.047), 0.022, iron),
    tube(point(0.21, 0, -0.58), point(-center, 0, -0.58), 0.021, iron),
    ...sides.map((s) =>
      tube(
        point(-center, 0, -0.58),
        point(-center + s * 1.94, 0, -0.73),
        0.019,
        edge,
      ),
    ),
  ];
}

function interior() {
  const seat = brakeCabInterior(
    'bay339:brake-cab-interior',
    'bay339',
    point(center - 0.045, 0, 1.31),
    0,
    point(0.255, 0, 0.895),
  );
  return { ...seat, shapes: seat.shapes.slice(0, 2) };
}
