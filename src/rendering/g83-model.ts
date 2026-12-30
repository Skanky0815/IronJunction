import { smokeBox } from './g82-details';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { G82, G83 } from '../shared/g9-geometry';
import { g82Anchors, g82Part, keepG82Part } from './g82-model';
import { G81 as c, g81Part } from './g81-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import type { G81Variant } from './g81-model';

const delta = G83.endShift - G82.endShift;
const lift = G83.tenderLift;
export function g83Anchors(variant: G81Variant) {
  const anchors = g82Anchors(variant);
  for (const [name, v] of Object.entries(anchors)) {
    v.x += /tender|water|coal|:rear:|coupling:rear|couplingTrigger:rear/.test(
      name,
    )
      ? delta
      : -delta;
    if (/water|coal|tail:tender/.test(name)) v.z += lift;
  }
  return anchors;
}
export function g83Parts(parts: Part[]) {
  return parts.filter(keepG82Part).map(g82Part).map(adapt);
}
function adapt(part: Part): Part {
  const id = part.id.slice(4);
  const move = (dx: number, z = 0) => ({
    ...part,
    origin: p(part.origin.x + dx, part.origin.y, part.origin.z + z),
  });
  if (id === 'engine') return move(-delta);
  if (id === 'tender') return move(delta);
  if (id === 'tender-tank') return tank();
  if (/^(coal-bunker|water-neck|water-lid|tender-rear-equipment)$/.test(id))
    return move(0, lift);
  return enginePart(part, id);
}
function enginePart(part: Part, id: string): Part {
  if (id === 'front-lamp-sheet') return front();
  if (id === 'cab-vent')
    return g81Part(
      id,
      [
        box(-1.86, -0.47, 4.045, 1.66, 0.94, 0.109, c.roof),
        box(-1.9, -0.51, 4.154, 1.74, 1.02, 0.036, c.black),
      ],
      'engine',
      part.origin,
    );
  if (id.startsWith('cab-side:'))
    return {
      ...part,
      shapes: [...part.shapes, ...cabTrim(Number(id.split(':')[1]))],
    };
  if (id.startsWith('cylinder:'))
    return outsideCylinder(Number(id.split(':')[1]));
  if (id === 'smokebox')
    return g81Part(id, [...smokeBox(false).shapes, ...insideCylinder()]);
  if (id === 'boiler-pipes')
    return { ...part, shapes: [...part.shapes, ...heater()] };
  if (id === 'smokebox-door')
    return { ...part, shapes: [...part.shapes, ...handwheel()] };
  return part;
}
function tank() {
  const rear = c.tenderTankRear;
  return g81Part(
    'tender-tank',
    [
      box(rear, -1.3, 1.23, -3.16 - rear, 2.6, 1.21 + lift, c.green),
      box(rear - 0.02, -1.34, 2.44 + lift, -3.13 - rear, 2.68, 0.06, c.green),
      box(rear - 0.315, -0.4, 1.23, 0.32, 0.8, lift, c.green),
      ...[-1, 1].flatMap(tankSide),
    ],
    'tender',
  );
}
function tankSide(s: number) {
  const rear = c.tenderTankRear;
  return [
    ...[-8.015, -6.35, -4.83, -3.3].map((x) =>
      box(x - 0.011, s * 1.304 - 0.009, 1.24, 0.022, 0.018, 1.44, c.green),
    ),
    ...[-3.97, -3.35].map((x) =>
      box(x, s * 1.312 - 0.016, 2.1, 0.024, 0.032, 0.55, c.greenLight),
    ),
    ...[2.1, 2.626].map((z) =>
      box(-3.946, s * 1.312 - 0.016, z, 0.596, 0.032, 0.024, c.greenLight),
    ),
    box(-7.65, s * 1.17 - 0.03, 2.74, 0.35, 0.06, 0.38, c.green),
    box(
      rear + 0.03,
      s * 1.309 - 0.015,
      1.26,
      -3.21 - rear,
      0.03,
      0.044,
      c.greenLight,
    ),
    tube(p(-3.14, s * 1.28, 2.82), p(-3.14, s * 1.28, 3.06), 0.024, c.green),
  ];
}
function heater() {
  const at = (x: number, z: number) => p(x, -1.095, z);
  return [
    tube(at(3.43, 2.47), at(5.57, 2.47), 0.227, c.green),
    ...[3.46, 5.48].flatMap((x) => [
      tube(at(x, 2.47), at(x + 0.058, 2.47), 0.246, c.black),
      box(x, -1.185, 2.2, 0.06, 0.18, 0.09, c.black),
    ]),
    tube(at(5.56, 2.47), at(5.71, 2.47), 0.144, c.black),
    tube(at(5.7, 2.47), p(5.7, -0.85, 3.23), 0.042, c.greenLight),
    tube(at(3.43, 2.47), at(3.12, 2.47), 0.066, c.black),
  ];
}
function outsideCylinder(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.11, z);
  return g81Part('cylinder:' + s, [
    tube(at(5.81, 0.76), at(6.76, 0.76), 0.35, c.black),
    box(5.82, s * 1.11 - 0.308, 0.76, 0.93, 0.616, 0.61, c.black),
    tube(at(5.81, 1.34), at(6.77, 1.34), 0.196, c.black),
    ...[5.77, 6.73].flatMap((x) => [
      tube(at(x, 0.76), at(x + 0.072, 0.76), 0.369, c.black),
      tube(at(x, 1.34), at(x + 0.072, 1.34), 0.209, c.black),
    ]),
    ...[5.94, 6.56].map((x) =>
      box(x, s * 1.416 - 0.02, 0.76, 0.04, 0.04, 0.58, c.black),
    ),
    ...coverBolts(s),
    tube(at(6.28, 1.14), p(6.28, s * 1.483, 1.14), 0.12, c.black),
    tube(at(6.8, 0.76), at(7.08, 0.76), 0.125, c.black),
    tube(at(7.08, 0.76), at(7.92, 0.76), 0.051, c.gearSteel),
    tube(at(6.8, 1.34), at(7.03, 1.34), 0.083, c.black),
  ]);
}
function insideCylinder() {
  return [
    tube(p(6.05, 0, 1.26), p(7.45, 0, 1.57), 0.336, c.black),
    tube(p(7.45, 0, 1.57), p(7.97, 0, 1.685), 0.137, c.black),
    tube(p(7.97, 0, 1.685), p(8.27, 0, 1.75), 0.057, c.black),
  ];
}
function handwheel() {
  const at = (i: number) =>
    p(
      8.19,
      0.139 * Math.cos((i * Math.PI) / 6),
      2.5 + 0.139 * Math.sin((i * Math.PI) / 6),
    );
  return [
    ...Array.from({ length: 12 }, (_, i) =>
      tube(at(i), at(i + 1), 0.018, c.gearSteel),
    ),
    tube(at(3), at(9), 0.019, c.gearSteel),
  ];
}

function front() {
  return g81Part('front-lamp-sheet', [
    surface(
      [
        p(7.43, -0.41, 2.08),
        p(7.43, 0.41, 2.08),
        p(8.02, 0.41, 1.18),
        p(8.02, -0.41, 1.18),
      ],
      c.black,
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(7.38, s * 0.69, 2.39), p(8.15, s * 0.69, 1.18), 0.053, c.black),
      box(8.04, s * 0.69 - 0.08, 1.18, 0.21, 0.16, 0.05, c.black),
      ...[-1, 1].map((d) =>
        tube(
          p(8.35, s * 1.02 + d * 0.066, 1.5),
          p(8.35, s * 1.02 + d * 0.066, 1.68),
          0.014,
          c.black,
        ),
      ),
      tube(
        p(8.35, s * 1.02 - 0.066, 1.68),
        p(8.35, s * 1.02 + 0.066, 1.68),
        0.014,
        c.black,
      ),
    ]),
  ]);
}
function coverBolts(s: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      y = s * 1.11 + 0.297 * Math.cos(a),
      z = 0.76 + 0.297 * Math.sin(a);
    return tube(p(6.8, y, z), p(6.833, y, z), 0.025, c.black);
  });
}
function cabTrim(s: number) {
  const y = s * 1.316;
  return [
    {
      ...box(-1.705, s * 1.265 - 0.01, 3.01, 0.56, 0.02, 0.22, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    box(-1.705, s * 1.265 - 0.044, 2.978, 0.56, 0.088, 0.032, c.greenLight),
    tube(p(-3.01, s * 1.387, 3.52), p(-0.15, s * 1.387, 3.52), 0.023, c.black),
    ...[-1.74, -1.01].flatMap((x) =>
      [1, -1].map((d) => {
        const edge = x + (d === 1 ? 0.034 : 0.596);
        return surface(
          [p(edge, y, 3.24), p(edge + d * 0.075, y, 3.24), p(edge, y, 3.165)],
          c.greenLight,
        );
      }),
    ),
  ];
}
