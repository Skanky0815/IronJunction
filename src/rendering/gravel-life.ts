import {
  haul,
  porter,
  tilted,
  ramp,
  parking as cart,
  shovelStand as base,
} from './gravel-haul';
import { GRAVEL, rockMesh, variation } from './bulk-surface';
import { shovelParts } from './bulk-shoveling';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { tube, surface } from './platform-primitives';

export const GRAVEL_PERIOD = 48;
export const GRAVEL_CENTER = point(21, -6.2);
const floor = 0.017;
const iron = 0x443f38;
const wood = 0x9d754a;

const site = { base: point(), load: 'gravel' as const, color: GRAVEL.color };
const side = [-1, 1];
const origin = point();
function part(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
): PlacedPart {
  return { id: 'gravel-life:' + id, position, origin, angle: 0, shapes };
}

function wheel() {
  const at = (i: number) =>
    point(
      -0.61 + 0.22 * Math.sin((i * Math.PI) / 8),
      0,
      0.237 + 0.22 * Math.cos((i * Math.PI) / 8),
    );
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      tube(at(i), at(i + 1), 0.017, iron),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(point(-0.61, 0, 0.237), at(2 * i), 0.015, wood, 'timber'),
    ),
    tube(point(-0.61, -0.18, 0.237), point(-0.61, 0.18, 0.237), 0.034, iron),
  ];
}

function frame(s: number) {
  const a = point(-0.61, 0.13 * s, 0.237);
  const b = point(0.32, 0.23 * s, 0.43);
  const c = point(0.32, 0.23 * s, 0);
  return [
    tube(a, b, 0.039, wood, 'timber'),
    tube(b, point(1.05, 0.29 * s, 0.71), 0.034, wood, 'timber'),
    tube(b, c, 0.026, iron),
    tube(point(-0.08, 0.2 * s, 0.355), c, 0.021, iron),
    tube(
      point(0.8, 0.27 * s, 0.613),
      point(1.05, 0.29 * s, 0.71),
      0.038,
      0x71472c,
      'timber',
    ),
  ];
}

const corner = (x: number, y: number, upper: boolean) =>
  point(
    x * (upper ? 0.46 : 0.34),
    y * (upper ? 0.32 : 0.22),
    upper ? 0.75 : 0.45,
  );

function tray(s: number) {
  return [
    surface(
      [
        corner(-1, s, false),
        corner(1, s, false),
        corner(1, s, true),
        corner(-1, s, true),
      ],
      wood,
      'sawmillBoard',
    ),
    surface(
      [
        corner(s, 1, false),
        corner(s, -1, false),
        corner(s, -1, true),
        corner(s, 1, true),
      ],
      wood,
      'sawmillBoard',
    ),
    tube(corner(-1, s, true), corner(1, s, true), 0.019, iron),
    tube(corner(s, -1, true), corner(s, 1, true), 0.019, iron),
    ...side.map((y) =>
      tube(corner(s, y, false), corner(s, y, true), 0.018, iron),
    ),
  ];
}

const body = [
  ...side.flatMap(frame),
  ...side.flatMap(tray),
  surface(
    side.flatMap((x) => [corner(x, x, false), corner(x, -x, false)]),
    wood,
    'timber',
  ),
];
const tire = wheel();
const barrow = part('barrow', cart, [...tire, ...body]);

const fill = rockMesh(GRAVEL, 0.7, 0.45, (u, v) =>
  point(
    (u - 0.5) * 0.7,
    (v - 0.5) * 0.45,
    0.12 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v),
  ),
).shapes;
const spill = part(
  'spill',
  point(21.22, -5.12, floor),
  rockMesh(GRAVEL, 1, 0.72, (u, v) => {
    const a = 2 * u - 1,
      b = 2 * v - 1;
    const x = a * Math.sqrt(1 - (b * b) / 2),
      y = b * Math.sqrt(1 - (a * a) / 2);
    return point(0.5 * x, 0.36 * y, 0.23 * Math.max(0, 1 - Math.hypot(x, y)));
  }).shapes,
);
const poses = new Map<number, PlacedPart[]>();
function shovel(index: number) {
  const known = poses.get(index);
  if (known) return known;
  const t = index / 48;
  const parts = shovelParts(site, t * 3.2)
    .filter((p) => p.id !== 'shovel:load' || t < 0.67)
    .map((p) => ({
      ...p,
      id: 'gravel-life:' + p.id,
      position: transform(p.position, base, -Math.PI / 2),
      angle: p.angle - Math.PI / 2,
    }));
  poses.set(index, parts);
  return parts;
}

function loading(time: number) {
  const strokes = time / 3.2;
  const count = Math.floor(strokes + 0.35);
  const fillAt = point(cart.x, cart.y, cart.z + 0.46 + count * 0.049);
  return [
    barrow,
    ...shovel(Math.floor(strokes * 48) % 48),
    part('bed', fillAt, fill),
  ];
}

function fragment(i: number) {
  const r = 0.044 + 0.04 * variation(i);
  const a = point(-r, 0, 0),
    b = point(r * 0.5, -r, 0),
    c = point(r * variation(i + 16), r, -0.02),
    d = point(r * (variation(i + 77) - 0.5), 0, r),
    e = point(0, 0, -r * 0.7);
  return [
    surface([a, b, d], 0x75797c),
    surface([b, c, d], 0x605e5c),
    surface([c, a, d], 0x939597),
    surface([b, a, e], 0x555453),
    surface([c, b, e], 0x676567),
    surface([a, c, e], 0x737170),
  ];
}
const stones = Array.from({ length: 24 }, (_, i) => [
  ...fragment(i),
  ...fragment(i + 9).map((face) => ({
    ...face,
    points: face.points.map((p) =>
      point(
        p.x + 0.12 + variation(i + 91) * 0.14,
        p.y + variation(i + 27) * 0.24,
        p.z,
      ),
    ),
  })),
]);
function stone(time: number, i: number, level: number) {
  const n = time - (i * 2) / stones.length;
  const cycle = Math.floor(n / 2);
  const t = n - cycle * 2;
  const channel = level < 2 ? 0 : [0, -1, 1, 0, 1, -1, 0, 0][(cycle + 8) % 8];
  const spread = (variation(31 + i) - 0.5) * (1.36 - 0.4 * t);
  const x = 21 + 6 * channel + spread - 0.07;
  const fall = Math.max(0, t - 1.42);
  const along = 1.6 * t + 0.6 * t * t;
  const y = -11.94 + Math.min(along, 3.49) + fall * 2.7;
  const z =
    3.08 -
    (Math.min(along, 3.49) * 0.95) / 3.49 -
    0.74 * fall -
    4.905 * fall * fall;
  return {
    ...part('stone:' + i, point(x, y, z), stones[i]),
    angle: i + t * (2 + 5 * variation(i)),
  };
}
const drop = point(cart.x - 8.55, cart.y, floor);
const piles = Array.from({ length: 13 }, (_, i) => {
  const h = i / 12;
  return rockMesh(GRAVEL, 1.4, 1.05, (u, v) => {
    const a = 2 * u - 1,
      b = 2 * v - 1;
    const x = a * Math.sqrt(1 - (b * b) / 2),
      y = b * Math.sqrt(1 - (a * a) / 2);
    const size = 0.64 + 0.36 * h;
    return point(
      0.7 * x * size,
      0.525 * y * size,
      (0.18 + 0.18 * h) * Math.max(0, 1 - Math.hypot(x, y)),
    );
  }).shapes;
});
const parkedTool = shovel(0).filter((p) => p.id.endsWith(':equipment'));
const rolling = Array.from({ length: 16 }, (_, i) =>
  tilted(tire, (i * Math.PI) / 64),
);
const raised = tilted(body, 0.135);
function contents(angle: number, flow: number) {
  const height = 0.705 - 0.24 * flow;
  const bed = fill.map((s) => ({
    ...s,
    points: s.points.map((p) => point(p.x, p.y, height + p.z * (1 - flow))),
  }));
  return tilted(bed, angle);
}
const loaded = contents(0.135, 0);
function unload(t: number, angle: number) {
  if (t > 32.2) return [];
  const flow = ramp((t - 30.8) / 1.2);
  const parts = [
    part('bed', point(), angle === 0.135 ? loaded : contents(angle, flow)),
  ];
  for (let i = 0; i < 16; i++) {
    const age = t - 30.85 - i * 0.063;
    if (age < 0 || age > 0.31) continue;
    const pos = point(
      -0.83 - age * 1.6,
      0.44 * (variation(i) - 0.5),
      0.65 - 0.62 * age - 4.9 * age * age,
    );
    parts.push(part('dump:' + i, pos, stones[i]));
  }
  return parts.filter((p) => flow < 1 || p.id !== 'gravel-life:bed');
}
export function freightBarrow(t: number, at: Vec3, lift: number) {
  const m = haul(t, lift);
  const rim = rolling[Math.round(((m.distance / 0.237) * 64) / Math.PI) % 16];
  const frame = m.angle === 0.135 ? raised : tilted(body, m.angle);
  const hands = porter(t, m).map((p) => ({
    ...p,
    position: point(
      at.x + p.position.x - m.position.x,
      at.y + p.position.y - m.position.y,
      at.z + p.position.z - m.position.z,
    ),
  }));
  return [part('barrow', at, frame), part('wheel', at, rim), ...hands];
}

function transport(t: number) {
  const m = haul(t);
  const angle = m.angle;
  const rim = rolling[Math.round(((m.distance / 0.237) * 64) / Math.PI) % 16];
  const frame = !angle ? body : angle === 0.135 ? raised : tilted(body, angle);
  const parts = unload(t, angle);
  for (const p of parts) p.position = transform(p.position, m.position, 0);
  return [
    part('barrow', m.position, frame),
    part('wheel', m.position, rim),
    ...parts,
    ...parkedTool,
    ...porter(t, m),
  ];
}
function destination(t: number) {
  const level = ramp((t - 31) / 1.2) - ramp((t - 39) / 8);
  return part('destination', drop, piles[Math.round(level * 12)]);
}
export function gravelRest(): PlacedPart[] {
  return [barrow];
}
export function barrowLife(t: number) {
  return [spill, destination(t), ...(t < 16 ? loading(t) : transport(t))];
}
export function gravelLife(time: number, level = 2): PlacedPart[] {
  const t = time % GRAVEL_PERIOD;
  return [
    ...stones.map((_, i) => stone(t, i, level)),
    ...(level > 0 ? barrowLife(t) : [barrow]),
  ];
}
