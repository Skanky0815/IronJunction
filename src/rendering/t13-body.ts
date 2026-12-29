import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part as part } from './t11-spec';
import { t11Cab } from './t11-cab';
import { t11Boiler } from './t11-boiler';
import { t11Lamps } from './t11-lamps';
import { t11Details } from './t11-details';
import { cityBody } from './t11-variants';
import { t11WaterNeck } from './t11-water-lid';
import { lining, prussianLine } from './prussian-tank-lining';
import { t11Hatches } from './t11-hatches';
import type { T11Motion } from './t11-motion';
const sides = [-1, 1];
function move(q: Part, x: number, z = 0) {
  return { ...q, origin: p(q.origin.x + x, q.origin.y, q.origin.z + z) };
}
export function unionHatches(motion: T11Motion) {
  return t11Hatches(motion).map((q) => {
    if (q.id.endsWith(':sand')) return move(q, -0.105, -0.18);
    if (q.id.endsWith(':coal')) return move(q, 0.245);
    return move(q, 0, 0.165);
  });
}
export function unionBody(single = false) {
  return [
    ...cityBody('t93', t11Cab(0.14)),
    ...t11Boiler().map(boiler),
    ...t11Lamps().map((q) =>
      move(q, q.id.startsWith('t11:lamp:-1') ? 0.045 : -0.045),
    ),
    ...t11Details('t93')
      .filter((q) => q.id === 't11:air-pump')
      .map((q) => move(q, -0.94, 0.085)),
    ...sides.flatMap((s) => [
      move(t11WaterNeck(s), 0, 0.165),
      part('water-tank:' + s, tank(s)),
      part('steam-pipes:' + s, pipes(s)),
      part('lining:' + s, trim(s, single)),
    ]),
    part('coal-bunker', bunker()),
    part('coal-fill', [
      box(-4.84, -1.23, 2.58, 0.85, 2.46, 0.06, 0x30352b, 'coal'),
    ]),
  ];
}
function boiler(q: Part) {
  if (q.id.endsWith(':boiler')) return move(cityBody('t93', [q])[0], 0, 0.02);
  if (q.id.endsWith(':smokebox'))
    return part('smokebox', [
      tube(p(2.95, 0, 2.52), p(4.5, 0, 2.52), 0.735, c.black),
      ...[2.955, 4.44].map((x) =>
        tube(p(x, 0, 2.52), p(x + 0.052, 0, 2.52), 0.75, c.black),
      ),
    ]);
  if (q.id.endsWith(':steam-dome')) return move(q, 0.21, -0.135);
  if (q.id.endsWith(':chimney')) return move(q, -0.12, -c.boilerLift);
  if (q.id.endsWith(':sand-box')) return move(q, -0.105, -0.18);
  if (q.id.endsWith(':safety-valves')) return move(q, -0.4, -0.18);
  return move(q, 0, -0.1825);
}
function bunker() {
  return [
    box(-4.9, -1.29, 1.56, 0.065, 2.58, 1.14, c.green),
    box(-4.9, -1.29, 1.56, 0.97, 2.58, 0.07, c.green),
    ...sides.flatMap((s) => [
      box(-4.9, s * 1.255 - 0.035, 1.56, 0.97, 0.07, 1.14, c.green),
      tube(p(-4.97, s * 1.12, 1.75), p(-4.97, s * 1.12, 2.57), 0.019, c.black),
      ...[1.75, 2.57].map((z) =>
        tube(p(-4.97, s * 1.12, z), p(-4.89, s * 1.12, z), 0.019, c.black),
      ),
      ...[1.76, 2.09, 2.42].map((z) =>
        box(-5.075, s * 0.94 - 0.13, z, 0.18, 0.26, 0.034, c.black),
      ),
    ]),
  ];
}
function tank(s: number) {
  const y = s > 0 ? 0.57 : -1.24;
  return [
    box(-1.88, y, 1.56, 3.73, 0.67, 1.23, c.green),
    box(1.85, y, 1.86, 0.95, 0.67, 0.93, c.green),
    box(-1.88, y - 0.016, 2.79, 4.7, 0.702, 0.04, c.green),
    ...[-1.85, -0.91, 0.56, 1.78, 2.77].flatMap((x) =>
      Array.from({ length: 8 }, (_, i) => 1.63 + i * 0.154)
        .filter((z) => x < 1.85 || z > 1.86)
        .map((z) =>
          tube(p(x, s * 1.24, z), p(x, s * 1.25, z), 0.012, c.greenLight),
        ),
    ),
    tube(p(-1.87, s * 1.13, 2.92), p(2.66, s * 1.13, 2.92), 0.017, c.black),
    ...[-1.78, -0.59, 0.66, 1.77, 2.65].map((x) =>
      tube(p(x, s * 1.13, 2.83), p(x, s * 1.13, 2.92), 0.016, c.black),
    ),
  ];
}
function trim(s: number, single: boolean) {
  const path = [
    [-1.69, 1.65],
    [1.68, 1.65],
    [1.76, 1.73],
    [1.76, 1.86],
    [1.85, 1.95],
    [2.62, 1.95],
    [2.71, 2.04],
    [2.71, 2.61],
    [2.62, 2.7],
    [-1.69, 2.7],
    [-1.79, 2.6],
    [-1.79, 1.75],
    [-1.69, 1.65],
  ];
  return [
    ...prussianLine(
      path.map(([x, z]) => p(x, s * 1.251, z)),
      single,
    ),
    ...lining(-2.906, -1.97, s * 1.28, 1.65, 2.7, single),
    ...lining(-4.82, -4.025, s * 1.3, 1.65, 2.61, single),
  ];
}
function pipes(s: number) {
  const pipe = [
    [3.69, 0.61, 2.63],
    [3.69, 0.83, 2.56],
    [3.74, 0.94, 2.43],
    [3.98, 1.06, 2.08],
    [4.05, 1.09, 1.98],
    [4.05, 1.09, 1.82],
  ].map(([x, y, z]) => p(x, s * y, z));
  return [
    ...pipe.slice(1).map((b, i) => tube(pipe[i], b, 0.097, c.black)),
    tube(p(2.84, s * 0.73, 2.87), p(4.42, s * 0.73, 2.87), 0.021, c.black),
    ...[3.05, 3.82, 4.36].map((x) =>
      tube(p(x, s * 0.61, 2.87), p(x, s * 0.73, 2.87), 0.018, c.black),
    ),
    ...[-0.49, 0.79].map((x) =>
      tube(p(0.12, s * 0.29, 3.44), p(x, s * 0.76, 2.59), 0.022, c.green),
    ),
  ];
}
