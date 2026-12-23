import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
const axis = (x: number) => point(x, 0, 2.105);
function tank(s: number) {
  const y = s > 0 ? 0.57 : -1.24;
  return t11Part('water-tank:' + s, [
    box(-1.89, y, 1.56, 3.98, 0.67, 1.055, c.green),
    box(-1.89, y - 0.016, 2.615, 4, 0.702, 0.035, c.green),
    box(-1.89, y - 0.012, 1.56, 4, 0.694, 0.04, c.greenLight),
    ...[-1.8, -0.72, 0.2, 1.12, 2.02].flatMap((x) =>
      Array.from({ length: 7 }, (_, i) => {
        const z = 1.68 + 0.14 * i;
        return tube(
          point(x, s * 1.235, z),
          point(x, s * 1.25, z),
          0.012,
          c.greenLight,
        );
      }),
    ),
  ]);
}
const profile = [
  [2.71, 0.39],
  [2.84, 0.365],
  [2.94, 0.276],
  [3.1, 0.215],
  [3.28, 0.194],
  [cityLayouts.t92.height - 0.045, 0.234],
];
function stack() {
  const { chimney: x, height: h } = cityLayouts.t92;
  const at = (i: number, j: number) => {
    const a = (i * Math.PI) / 10,
      [z, r] = profile[j];
    return point(x + r * Math.cos(a), r * Math.sin(a), z);
  };
  const band = (z: number, r: number) =>
    tube(point(x, 0, z), point(x, 0, z + 0.045), r, c.black);
  return t11Part('chimney', [
    ...profile
      .slice(1)
      .flatMap((_, j) =>
        Array.from({ length: 20 }, (_, i) =>
          surface(
            [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
            c.black,
          ),
        ),
      ),
    band(3.265, 0.214),
    band(h - 0.045, 0.25),
  ]);
}
function mainzPipes(s: number) {
  return t11Part('steam-pipes:' + s, [
    ...deckPipe(s),
    tube(
      point(-1.87, s * 0.515, 2.675),
      point(3.12, s * 0.515, 2.675),
      0.021,
      c.green,
    ),
    tube(
      point(0.225, s * 0.3, 3),
      point(0.225, s * 0.72, 2.53),
      0.022,
      c.black,
    ),
    tube(
      point(0.225, s * 0.72, 2.53),
      point(0.86, s * 0.7, 0.12),
      0.018,
      c.black,
    ),
  ]);
}
function mainzSmoke() {
  return t11Part('smokebox', [
    tube(axis(3.02), axis(4.23), 0.73, c.black),
    ...[3.02, 4.18].map((x) => tube(axis(x), axis(x + 0.05), 0.747, c.black)),
    box(3.04, -0.47, 1.16, 1.1, 0.94, 0.75, c.black),
  ]);
}
export function mainzBody(p: Part, s: number): Part | undefined {
  const move = (dx: number, dz: number) => ({
    ...p,
    origin: point(p.origin.x + dx, p.origin.y, p.origin.z + dz),
  });
  if (p.id.startsWith('t11:water-tank')) return tank(s);
  if (p.id.startsWith('t11:steam-pipes')) return mainzPipes(s);
  switch (p.id) {
    case 't11:smokebox':
      return mainzSmoke();
    case 't11:smokebox-door':
      return move(-0.27, -0.5975);
    case 't11:chimney':
      return stack();
    case 't11:steam-dome':
      return mainzDome();
    case 't11:sand-box':
      return move(0, -0.6425);
    case 't11:safety-valves':
      return move(-0.18, -0.54);
    case 't11:air-pump':
      return move(-1.18, -0.16);

    case 't11:boiler':
      return mainzBoiler();
  }
}
function mainzBoiler() {
  return t11Part('boiler', [
    tube(axis(-1.95), axis(3.03), 0.73, c.green),
    ...[-1.19, -0.29, 1.25, 2.95].map((x) =>
      tube(axis(x), axis(x + 0.04), 0.742, c.greenLight),
    ),
  ]);
}

function mainzDome() {
  const at = (z: number) => point(2.42, 0, z);
  return t11Part('steam-dome', [
    tube(at(2.71), at(3.36), 0.397, c.green),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        at(3.36 + i * 0.024),
        at(3.384 + i * 0.024),
        0.397 * Math.sqrt(1 - (i / 6) ** 2),
        c.green,
      ),
    ),
    tube(at(3.5), at(3.575), 0.031, c.black),
  ]);
}

function deckPipe(s: number) {
  const r = 0.042,
    z = c.cabFloorZ + r;
  const at = (x: number, y = 1.12, h = z) => point(x, s * y, h);
  const inlet =
    s > 0
      ? [
          at(3.18, 0.72),
          at(2.63, 0.72),
          at(2.57, 0.78),
          at(2.57, 1.05),
          at(2.5),
        ]
      : [at(3.92, 0.91), at(3.92, 1.05), at(3.85), at(2.5)];
  const route = [...inlet, at(2.44, 1.12, z - 0.06), at(2.44, 1.12, 1.32)];
  return [
    ...route.slice(1).map((b, i) => tube(route[i], b, r, c.black)),
    ...route.slice(1, -1).map(pipeJoint),
    ...(s > 0
      ? [tube(at(3.06, 0.72), at(3.13, 0.72), 0.057, c.black)]
      : [
          tube(at(3.92, 0.94), at(3.92, 0.99), 0.057, c.black),
          tube(at(3.55), at(3.58), 0.051, c.black),
        ]),
  ];
}
function pipeJoint(v: ReturnType<typeof point>) {
  return tube(
    point(v.x - 0.011, v.y, v.z),
    point(v.x + 0.011, v.y, v.z),
    0.042,
    c.black,
  );
}
