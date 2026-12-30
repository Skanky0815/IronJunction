import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11CabEnds } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { t11WaterNeck } from './t11-water-lid';
import { t11Lamps } from './t11-lamps';
import { borsigSide, borsigRoof } from './t20-cab';
import { cityOffsets, citySand, T20_COAL } from '../shared/t11-geometry';
import { borsigDoor, borsigApron } from './t20-front';
import { cityLayouts } from './t11-layout';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t20;
const d = cityOffsets.t20;
const { black, green, greenLight } = T11;
const rear = -5.54,
  front = -3.1;
const sides = [-1, 1];
const T20_TANK_BOTTOM = 1.92;
const tankHeight = 2.77 - T20_TANK_BOTTOM;
export function move20(q: Part, x: number, z = 0): Part {
  return { ...q, origin: p(q.origin.x + x, q.origin.y, q.origin.z + z) };
}
function cab() {
  return [
    ...t11CabEnds(0.14).map((q, i) =>
      move20(q, i ? front - T11.cabFront : rear - T11.cabRear, 0.23),
    ),
    borsigRoof(),
    t11Part('coal-bunker', [
      ...sides.map((s) =>
        box(-7.08, s * 1.26 - 0.03, 1.56, 1.54, 0.06, 1.14, green),
      ),
      box(-7.08, -1.23, 1.56, 0.075, 2.46, 1.14, green),
      ...bunkerTop(),
      ...sides.flatMap(bunkerDetail),
      box(rear, -1.26, 1.56, 0.07, 2.52, 0.23, green),
      box(front, -1.26, 1.56, 0.07, 2.52, 0.23, green),
    ]),
    ...sides.flatMap((s) => [
      borsigSide(s),
      { ...t11CabDoor(s), origin: p(-d.cab, s * 0.054, 0) },
    ]),
  ];
}
function bunkerTop() {
  const { front: end, rear: start, half, top } = T20_COAL;
  const length = end - start;
  return [
    box(-7.08, -1.29, 2.66, 1.54, 2.58, 0.04, green),
    ...[start, end - 0.05].map((x) =>
      box(x, -half, 2.7, 0.05, half * 2, top - 2.7, green),
    ),
    ...sides.map((s) =>
      box(
        start,
        s * (half - 0.025) - 0.025,
        2.7,
        length,
        0.05,
        top - 2.7,
        green,
      ),
    ),
    coalFloor(start, half, length),
    tube(p(-7.21, -1, 2.36), p(-7.21, 1, 2.36), 0.18, green),
  ];
}
function bunkerDetail(s: number) {
  const y = s * 1.16;
  return [
    tube(p(-6.97, s * 1.32, 2.56), p(-5.59, s * 1.32, 2.56), 0.022, green),
    ...[-6.97, -5.59].map((x) =>
      tube(p(x, s * 1.28, 2.56), p(x, s * 1.32, 2.56), 0.034, green),
    ),
    ...[-0.095, 0.095].flatMap((a) => [
      tube(p(-7.23, y + a, 1.23), p(-7.23, y + a, 2.69), 0.018, black),
      tube(p(-7.23, y + a, 2.69), p(-7.06, y + a, 2.69), 0.018, black),
    ]),
    ...Array.from({ length: 6 }, (_, i) => {
      const z = 1.29 + i * 0.25;
      return tube(p(-7.23, y - 0.095, z), p(-7.23, y + 0.095, z), 0.016, black);
    }),
  ];
}
function tankCurve(y: number) {
  const top = T20_TANK_BOTTOM;
  const edge = [
    [-1.42, top - 0.16],
    [-1.399, top - 0.08],
    [-1.34, top - 0.02],
    [-1.26, top],
  ];
  return edge.slice(1).flatMap(([x, z], i) => {
    const [a, b] = edge[i];
    return extrude(
      i === 2
        ? [
            [a, b],
            [x, z],
            [a, top],
          ]
        : [
            [a, b],
            [x, z],
            [x, top],
            [a, top],
          ],
      y,
      0.57,
      green,
    );
  });
}
function tank(s: number) {
  const y = s * 1.055 - 0.285;
  return t11Part('water-tank:' + s, [
    box(front, y, T20_TANK_BOTTOM, 7.17, 0.57, tankHeight, green),
    box(front, y, 1.56, 1.68, 0.57, T20_TANK_BOTTOM - 1.56, green),
    ...tankCurve(y),
    box(front, y - 0.018, 2.77, 7.19, 0.606, 0.035, greenLight),
    box(3.96, y - 0.01, T20_TANK_BOTTOM, 0.055, 0.59, tankHeight, greenLight),
    box(4.07, y + (s < 0 ? 0.12 : 0), 2.28, 0.235, 0.45, 0.48, green),
    box(front, y - 0.019, 1.56, 1.68, 0.608, 0.052, greenLight),
    box(-1.26, y - 0.014, T20_TANK_BOTTOM, 5.33, 0.598, 0.034, greenLight),
    ...[3.98, -3.05].map((x) =>
      tube(p(x, s * 1.356, 2.23), p(x, s * 1.356, 2.69), 0.019, green),
    ),
    tube(p(-4.42, s * 1.37, 2.68), p(-1.04, s * 1.37, 2.68), 0.019, green),
    ...[-4.42, -3.1, -2.05, -1.04].map((x) =>
      tube(p(x, s * 1.31, 2.68), p(x, s * 1.37, 2.68), 0.032, green),
    ),
  ]);
}
function crown(x: number, i: number) {
  const at = (z: number) => p(x, 0, z);
  const h = i === 1 ? 4.21 : 4.15;
  return t11Part('dome:' + i, [
    tube(at(3.74), at(h - 0.09), 0.48, green),
    tube(at(h - 0.09), at(h - 0.035), 0.44, greenLight),
    tube(at(h - 0.035), at(h), 0.35, green),
    ...(i === 1 ? [] : [tube(at(h), at(h + 0.035), 0.19, black)]),
  ]);
}
function boiler() {
  const axis = (x: number) => p(x, 0, g.boilerZ);
  const at = (z: number) => p(g.chimney, 0, z);
  return [
    t11Part('boiler', [
      tube(axis(front), axis(3.47), 0.955, green),
      box(front, -0.73, 1.54, 1.98, 1.46, 1.68, green),
      ...[-2.75, -1.32, 0.08, 1.47, 2.84].map((x) =>
        tube(axis(x), axis(x + 0.045), 0.972, black),
      ),
      box(-3.1, -0.51, 3.68, 1.42, 1.02, 0.36, green),
      tube(p(-2.62, 0, 3.78), p(-2.62, 0, 4.15), 0.085, black),
    ]),
    t11Part('smokebox', [
      tube(axis(3.47), axis(5.89), 0.986, black),
      ...[3.47, 5.8].map((x) => tube(axis(x), axis(x + 0.065), 1.005, black)),
      box(4.29, -0.61, 1.18, 1.45, 1.22, 1.05, black),
    ]),
    borsigDoor(),
    borsigApron(),
    t11Part('chimney', [
      tube(at(3.94), at(4.16), 0.354, black),
      tube(at(4.16), at(4.5), 0.292, black),
      tube(at(4.5), at(g.height), 0.32, black),
    ]),
    ...[-0.95, citySand.t20.x, 2.16].map(crown),
  ];
}
function pumps() {
  return t11Part(
    'compressors',
    [4.52, 5.11].flatMap((x) => {
      const at = (z: number) => p(x, 1.145, z);
      return [
        tube(at(1.78), at(3.13), 0.154, black),
        tube(at(2.74), at(3.07), 0.19, green),
        ...[1.78, 1.94, 2.56, 2.73, 3.06].map((z) =>
          tube(at(z), at(z + 0.045), 0.21, black),
        ),
        ...Array.from({ length: 7 }, (_, i) =>
          tube(at(2 + i * 0.08), at(2.04 + i * 0.08), 0.2, greenLight),
        ),
        tube(at(2.67), p(x, 0.74, 2.67), 0.068, black),
        tube(at(3.13), at(3.25), 0.068, greenLight),
        tube(at(3.18), p(4.82, 1.145, 3.18), 0.025, greenLight),
        tube(at(1.86), p(x, 0.6, 1.86), 0.055, black),
      ];
    }),
  );
}
function sandPipes(s: number) {
  const x = citySand.t20.x;
  return [
    box(x - 0.29, s * 0.51 - 0.11, 3.89, 0.58, 0.22, 0.15, green),
    ...[-1.6, -0.75, 0, 0.75, 1.6].flatMap((dx, i) => {
      const u = x + (i - 2) * 0.105;
      const a = p(u, s * 0.61, 3.96);
      const b = p(u, s * 0.83, 3.73);
      const c = p(u + dx * 0.45, s * 1.018, 3.36);
      const d = p(x + dx, s * 1.05, 2.79);
      return [
        tube(a, b, 0.022, greenLight),
        tube(b, c, 0.022, greenLight),
        tube(c, d, 0.022, greenLight),
      ];
    }),
  ];
}
function pipes(s: number) {
  const y = s * 0.97;
  return t11Part('pipes:' + s, [
    ...[3.02, 3.18].map((z) =>
      tube(p(front, y, z), p(5.55, y, z), 0.023, black),
    ),
    ...[-2.6, -1.32, 0.08, 1.47, 2.84, 4.29, 5.5].map((x) =>
      tube(p(x, s * 0.89, 3.18), p(x, y, 3.18), 0.036, greenLight),
    ),
    ...sandPipes(s),
    ...Array.from({ length: 5 }, (_, i) => {
      const x = -2.86 + i * 0.25;
      return tube(p(x, s * 0.49, 3.9), p(x, s * 0.54, 3.9), 0.089, black);
    }),
    tube(p(-2.88, s * 0.67, 3.78), p(2.12, s * 0.67, 3.78), 0.028, black),
    tube(p(2.12, s * 0.67, 3.78), p(2.47, y, 3.12), 0.046, black),
  ]);
}
export function borsigBody() {
  return [
    ...cab(),
    ...boiler(),
    pumps(),
    feedPump(),
    ...sides.flatMap((s) => [
      tank(s),
      pipes(s),
      move20(t11WaterNeck(s), 0, d.water),
    ]),
    ...t11Lamps().map((q) =>
      move20(q, q.id.startsWith('t11:lamp:-1:') ? -d.extension : d.extension),
    ),
  ];
}
function feedPump() {
  const at = (z: number) => p(4.64, -1.11, z);
  return t11Part('feed-pump', [
    tube(at(1.85), at(3.1), 0.16, black),
    box(4.44, -1.29, 1.83, 0.4, 0.36, 0.46, green),
    ...[2.26, 2.4, 2.96, 3.08].map((z) =>
      tube(at(z), at(z + 0.045), 0.187, greenLight),
    ),
    tube(at(2.62), p(4.64, -0.77, 2.62), 0.065, black),
    tube(at(3.09), p(4.64, -0.86, 3.49), 0.04, greenLight),
    tube(p(4.64, -0.86, 3.49), p(3.42, -0.86, 3.49), 0.04, greenLight),
  ]);
}

function coalFloor(start: number, half: number, length: number) {
  return box(
    start + 0.05,
    -half + 0.05,
    3.1,
    length - 0.1,
    half * 2 - 0.1,
    0.08,
    black,
    'coal',
  );
}
