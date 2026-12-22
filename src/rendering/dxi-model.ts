import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import {
  point as p,
  placeAssembly,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  part,
  sides,
  dxiAnchors,
  straightRear,
  chassis,
  sand,
  water,
  hinge,
  topLamp,
  rearLamp,
  coalDepth,
  coalHinge,
} from './dxi-gear';
import { cab } from './dxi-cab';
import { tiltT11Part } from './t11-hinge';
import {
  exposedChamber,
  swivelDoor,
  workshopMotion,
  workshopParts,
} from './workshop-model';

const { black, green, gold, iron, shadow } = c;
function pipework(s: number) {
  const at = (x: number, z: number, y = 0.656) => p(x, s * y, z);
  return part('pipes:' + s, [
    tube(at(-1.54, 2.44), at(3.54, 2.44), 0.019, black),
    ...[-1.28, -0.48, 0.65, 1.58, 2.5, 3.54].map((x) =>
      tube(at(x, 2.44, 0.456), at(x, 2.44, 0.678), 0.024, black),
    ),
    tube(at(1.5, 3.05, 0.246), at(1.74, 2.56), 0.028, iron),
    tube(at(1.74, 2.56), at(2.42, 1.15, 0.85), 0.028, iron),
    tube(at(2.07, 1.27, 1.25), at(2.07, 1.58, 1.25), 0.025, black),
    tube(at(2.07, 1.58, 1.25), at(1.4, 1.58, 1.25), 0.021, black),
    tube(at(-1.54, 2.635, 0.393), at(3.14, 2.635, 0.393), 0.021, black),
    tube(at(3.43, 1.27, 0.894), at(3.12, 2.13, 0.53), 0.08, black),
    tube(at(3.77, 1.27, 0.73), at(3.77, 1.975, 0.473), 0.017, iron),
  ]);
}
function headlamp(front: boolean) {
  const d = front ? 1 : -1;
  const at = (x: number, z = 0) => p(x * d, 0, z);
  return part(
    front ? 'lamp:top' : 'lamp:-1:0',
    [
      tube(at(0, -0.24), at(0, -0.041), 0.062, black),
      tube(at(-0.105), at(0.12), 0.148, green),
      tube(at(0.12), at(0.135), 0.112, c.lamp),
      tube(at(0.003, 0.131), at(0.003, 0.27), 0.048, gold),
      tube(at(0.003, 0.2), at(0.003, 0.224), 0.078, gold),
      ...(front ? [] : [box(-0.074, -0.078, -0.27, 0.27, 0.156, 0.04, black)]),
    ],
    front ? topLamp : rearLamp,
  );
}
function stack() {
  const at = (r: number, z: number, i: number) =>
    p(
      3.07 + r * Math.cos((i * Math.PI) / 12),
      r * Math.sin((i * Math.PI) / 12),
      z,
    );
  const ring = (r: number, z: number, h: number, color: number) =>
    tube(p(3.07, 0, z), p(3.07, 0, z + h), r, color);
  return part('stack', [
    ring(0.304, 2.58, 0.106, black),
    ring(0.244, 2.686, 0.065, iron),
    ...Array.from({ length: 24 }, (_, i) =>
      surface(
        [
          at(0.172, 2.75, i),
          at(0.172, 2.75, i + 1),
          at(0.24, 4, i + 1),
          at(0.24, 4, i),
        ],
        black,
      ),
    ),
    ring(0.247, 3.95, 0.04, iron),
    ring(0.259, 3.99, 0.048, black),
    ring(0.204, 4.038, 0.002, 0x101010),
  ]);
}
function boiler() {
  const barrel = (a: number, b: number, r: number, color: number) =>
    tube(p(a, 0, 2.09), p(b, 0, 2.09), r, color);
  return part('boiler', [
    barrel(-1.55, 2.66, 0.594, green),
    ...[-1.26, -0.46, 0.86, 2.04].flatMap((x) => [
      barrel(x, x + 0.049, 0.608, shadow),
      barrel(x + 0.019, x + 0.031, 0.61, c.lining),
    ]),
    barrel(2.65, 3.855, 0.61, black),
    barrel(2.65, 2.72, 0.626, iron),
    barrel(3.79, 3.857, 0.628, black),
    box(2.79, -0.425, 1.269, 1.04, 0.85, 0.53, black),
    box(-1.57, -0.602, 1.26, 1.13, 1.204, 0.85, green),
    tube(p(1.5, 0, 2.6), p(1.5, 0, 2.72), 0.321, shadow),
    tube(p(1.5, 0, 2.72), sand, 0.257, green),
    tube(p(1.5, 0, 3.22), sand, 0.218, black),
  ]);
}
function dome() {
  const ring = (z: number, h: number, r: number, color: number) =>
    tube(p(0.01, 0, z), p(0.01, 0, z + h), r, color);
  return part('dome', [
    ring(2.55, 0.17, 0.431, shadow),
    ring(2.72, 0.625, 0.371, green),
    ring(3.345, 0.065, 0.354, green),
    ring(3.41, 0.039, 0.309, green),
    ring(3.449, 0.026, 0.228, green),
    ring(3.475, 0.085, 0.081, gold),
    tube(p(-0.67, 0, 2.65), p(-0.67, 0, 3.64), 0.034, black),
    tube(p(-0.67, 0, 3.56), p(0.01, 0, 3.54), 0.024, black),
    tube(p(-0.67, 0, 3.37), p(-0.67, 0, 3.465), 0.068, gold),
  ]);
}
function door() {
  return {
    ...part('smokebox-door', [
      tube(p(3.86, 0, 2.09), p(3.917, 0, 2.09), 0.527, iron),
      tube(p(3.917, 0, 2.09), p(3.99, 0, 2.09), 0.484, black),
      tube(p(3.99, 0, 2.09), p(4.058, 0, 2.09), 0.071, iron),
      tube(p(4.05, -0.153, 2.09), p(4.05, 0.153, 2.09), 0.017, black),
      tube(p(4.05, 0, 1.93), p(4.05, 0, 2.25), 0.017, black),
      ...sides.map((s) =>
        tube(
          p(3.996, 0.264, 2.09 + s * 0.174),
          p(3.86, 0.525, 2.09 + s * 0.174),
          0.026,
          iron,
        ),
      ),
    ]),
    anchors: { hinge },
  };
}
export function cap(
  id: string,
  center: Vec3,
  r: number,
  value: number,
  make = part,
) {
  return tiltT11Part(
    make(
      'hatch:' + id,
      [
        tube(p(r), p(r, 0, 0.039), r, id === 'sand' ? green : black),
        tube(p(r, -0.07, 0.058), p(r, 0.07, 0.058), 0.022, black),
      ],
      { ...center, x: center.x - r },
    ),
    'y',
    -value * 1.48,
  );
}
function lids(m: typeof closed) {
  return [
    ...sides.map((s) => cap('water:' + s, water(s), 0.2, m.water)),
    cap('sand', sand, 0.22, m.sand),
    tiltT11Part(
      part(
        'hatch:coal',
        [
          box(-coalDepth, -0.95, 0, coalDepth, 1.9, 0.03, black, 'cabMetal'),
          tube(
            p(0.09 - coalDepth, -0.13, 0.052),
            p(0.09 - coalDepth, 0.13, 0.052),
            0.023,
            iron,
          ),
        ],
        coalHinge,
      ),
      'y',
      1.45 * m.coal,
    ),
  ];
}
const closed = { entry: 0, door: 0, sand: 0, water: 0, coal: 0, cleaning: 0 };
type Service = typeof closed & { remaining?: number | undefined };
function root(angle: number, phase: number, rear: typeof straightRear): Part {
  return {
    id: 'dxi',
    origin: p(),
    yaw: angle,
    shapes: [],
    anchors: dxiAnchors(phase, rear),
  };
}
export function placedDxi(
  angle = 0,
  phase = 0,
  view = 'model',
  m: Service = closed,
  rear = straightRear,
) {
  const parts: Part[] = [root(angle, phase, rear), ...chassis(phase, rear)];
  if (view !== 'chassis')
    parts.push(
      ...cab(view === 'cab', m.entry),
      boiler(),
      dome(),
      stack(),
      headlamp(true),
      headlamp(false),
      door(),
      ...sides.map(pipework),
      ...lids(m),
    );
  return servicePose(parts, m);
}
export function servicePose(parts: Part[], m: Service, id = 'dxi') {
  const placed = placeAssembly({ id, parts }, {});
  if (!m.cleaning && !m.door) return placed;
  const fixedChamber = id === 'r33';
  return placed.flatMap((q) => {
    if (q.id !== id + ':smokebox-door') return [q];
    return m.cleaning
      ? workshopParts(
          q,
          workshopMotion(m.cleaning, m.remaining ?? 11 - m.cleaning),
          fixedChamber,
        )
      : [swivelDoor(q, m.door), ...(fixedChamber ? [] : [exposedChamber(q)])];
  });
}
