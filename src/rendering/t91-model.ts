import { citySand, T91_DROP } from '../shared/t11-geometry';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { line } from './coupled-motion';

import { T11 as c, t11Part } from './t11-spec';
import { cityExtension, cityLayouts } from './t11-layout';
import { cabFront, cabSide, cabRear } from './t91-cab';
import { chimney, boilerFittings, roofWhistle } from './t91-fittings';
import { waterTank, steppedBoard, bunkerLining } from './t91-tank';
import { mainzBody } from './t92-body';

const g = cityLayouts.t91;
const d = cityExtension('t91');
const front = d - cityExtension('t92');
const sides = [-1, 1];
const move = (q: Part, dx: number) => ({
  ...q,
  origin: p(q.origin.x + dx, q.origin.y, q.origin.z),
});
function trailingSuspension(s: number) {
  const x = g.leadingAxle,
    y = 0.56 * s;
  const leaf = (w: number, z: number) =>
    box(x - w / 2, y - 0.067, z, w, 0.134, 0.042, c.darkRed);
  return [
    ...[-1, 1].flatMap((k) => [
      box(x + k * 0.222 - 0.043, y - 0.084, 0.38, 0.086, 0.168, 0.76, c.red),
      box(x + k * 0.444 - 0.042, y - 0.075, 0.92, 0.084, 0.15, 0.23, c.red),
      tube(
        p(x + k * 0.444, y - 0.092, 0.95),
        p(x + k * 0.444, y + 0.092, 0.95),
        0.046,
        c.steel,
      ),
    ]),
    box(x - 0.27, y - 0.083, 0.34, 0.54, 0.166, 0.055, c.darkRed),
    leaf(0.56, 0.85),
    leaf(0.72, 0.89),
    leaf(0.94, 0.93),
    box(x - 0.075, y - 0.085, 0.84, 0.15, 0.17, 0.265, c.red),
  ];
}
function frameSide(s: number) {
  const y = s * 0.59 - 0.065;
  return [
    box(-5.01, y, 0.84, 0.49, 0.13, 0.685 - T91_DROP, c.red),
    box(g.leadingAxle - 0.64, y, 1.1, 1.28, 0.13, 0.425 - T91_DROP, c.red),
    ...trailingSuspension(s),
    box(-3.24, y, 0.64, 8.25, 0.13, 0.885 - T91_DROP, c.red),
    ...airReservoir(s),
  ];
}
const reservoirPipe = [
  [-0.18, 1.26],
  [-0.04, 1.26],
  [0.02, 1.2],
  [0.02, 1.12],
  [-0.04, 1.065],
  [-1.88, 1.065],
  [-2.25, 1.27],
  [-3.14, 1.27],
];
function airReservoir(s: number) {
  const at = (x: number, z: number, y = 1.16) => p(x, s * y, z);
  const red = c.red;
  return [
    tube(at(-1.6, 1.26), at(-0.18, 1.26), 0.15, red),
    ...[-1.52, -0.32].map((x) =>
      box(x, s * 1.16 - 0.045, 1.38, 0.055, 0.09, 0.08, c.darkRed),
    ),
    ...line(
      reservoirPipe.map(([x, z]) => at(x, z, 1.23)),
      red,
      0.019,
    ),
    tube(at(-0.89, 1.26, 1.29), at(-0.89, 1.26, 1.334), 0.037, c.darkRed),
    tube(at(-0.89, 1.26, 1.32), at(-0.89, 1.065, 1.23), 0.019, red),
  ];
}
export function cologneFrame(q: Part) {
  if (q.id.startsWith('t11:running-board:'))
    return lower(steppedBoard(q.id.endsWith(':-1') ? -1 : 1));
  if (q.id === 't11:frame')
    return t11Part('frame', [
      ...sides.flatMap(frameSide),
      ...[g.leadingAxle, ...g.axles, 4.65].map((x) =>
        box(x, -0.66, 1.31 - T91_DROP, 0.1, 1.32, 0.21, c.red),
      ),
    ]);
  if (q.id === 't11:rear-cab-box')
    return t11Part('rear-cab-box', [
      box(-5.01, -1.29, 0.87, 0.67, 2.58, 0.69 - T91_DROP, c.red),
      box(-4.34, -1.29, 1.12, 0.3, 2.58, 0.4 - T91_DROP, c.red),
    ]);
  if (q.id === 't11:rail-guards')
    return t11Part(
      'rail-guards',
      sides.flatMap((s) =>
        [-4.67, 4.68].map((x) =>
          box(x, s * 0.72 - 0.075, 0.14, 0.08, 0.15, 0.81, c.red),
        ),
      ),
    );
}
function pipes(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z);
  return t11Part('steam-pipes:' + s, [
    ...line(
      [
        at(citySand.t91.x, 0.26, 3.01),
        at(citySand.t91.x, 0.72, 2.53),
        at(1.59, 0.73, 1.38),
        at(1.59, 0.73, 0.11),
      ],
      c.black,
      0.021,
    ),
    ...bunkerLining(s),
  ]);
}
type Extend = (part: Part, xAt: (x: number) => number) => Part;
function colognePart(q: Part, extend: Extend) {
  const s = q.id.endsWith(':-1') ? -1 : 1;
  if (q.id.startsWith('t11:cab-side')) return cabSide(s);
  if (q.id === 't11:cab-wall:1') return cabFront();
  if (q.id === 't11:cab-wall:0') return cabRear();
  if (q.id === 't11:chimney') return chimney();
  if (q.id.startsWith('t11:cab-'))
    return extend(q, (x) => (x < -3.85 ? x - d : x - 0.38));
  if (q.id.startsWith('t11:water-neck'))
    return { ...q, origin: { ...q.origin, z: q.origin.z + 0.005 } };
  if (q.id.startsWith('t11:water-tank')) return waterTank(s);
  if (q.id.startsWith('t11:steam-pipes')) return pipes(s);
  if (q.id === 't11:air-pump') return move(q, -0.64);
  if (/^t11:(ventilator|coal-|bunker-|lamp:-1)/.test(q.id)) return move(q, -d);
  if (q.id.startsWith('t11:lamp:1')) return move(q, d);
  const detail = mainzBody(q, s);
  if (!detail) return q;
  if (q.id === 't11:boiler')
    return extend(detail, (x) => (x > 2.9 ? x + front : x));
  if (q.id === 't11:sand-box')
    return move(detail, citySand.t91.x - citySand.t92.x);
  if (q.id === 't11:steam-dome') return move(detail, 0.15);
  if (q.id === 't11:safety-valves') return detail;
  return move(detail, front);
}
function lower(q: Part) {
  return { ...q, origin: { ...q.origin, z: q.origin.z - T91_DROP } };
}
export function cologneBody(parts: Part[], extend: Extend) {
  return [
    ...parts.map((q) => colognePart(q, extend)),
    boilerFittings(),
    roofWhistle(),
  ].map((q) =>
    /^t11:(cab-|ventilator|coal-|bunker-|water-|roof-whistle)/.test(q.id)
      ? lower(q)
      : q,
  );
}
