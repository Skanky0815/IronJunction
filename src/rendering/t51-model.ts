import { wheelArch, wheelClearance } from './t11-wheel-arch';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts, cityExtension } from './t11-layout';
import { lining } from './prussian-tank-lining';
import { extrude } from './t11-tank-body';
import { t11CabRoof } from './t11-cab-roof';
import { berlinBoiler } from './t51-boiler';
import { T51_DROP, cityOffsets } from '../shared/t11-geometry';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const g = cityLayouts.t51;
const d = cityExtension('t51');
const rear = c.cabRear - d;
const front = -2.13;
function frameSide(s: number, end: number) {
  const y = s * 0.58 - 0.07;
  const deckStep = 3.85 + d;
  const frontEdge = end - 0.08;
  const top = c.frontBufferBeamTopZ - 1.12;
  const panel = (from: number, to: number, bottom: number) =>
    box(from, y, bottom, to - from, 0.14, 1.12 - bottom, c.red);
  const a = g.trailingAxle;
  const b = g.leadingAxle;
  return [
    box(-end, y, 1.12, deckStep + end, 0.14, 0.245, c.red),
    box(deckStep, y, 1.12, frontEdge - deckStep, 0.14, top, c.red),
    panel(-end, a - wheelClearance, 0.38),
    panel(a + wheelClearance, b - wheelClearance, 0.42),
    panel(b + wheelClearance, frontEdge, 0.42),
    ...[a, b].flatMap((x) => [
      ...wheelArch(y, x, 1.12),
      box(x - 0.12, s * 0.5 - 0.055, 0.85, 0.24, 0.11, 0.27, c.darkRed),
    ]),
  ];
}
export function berlinFrame() {
  const end = c.frameFront + d;
  return t11Part('frame', [
    ...[-1, 1].flatMap((s) => [
      ...frameSide(s, end),
      tube(p(-2.73, s * 1.03, 1.045), p(-1.61, s * 1.03, 1.045), 0.16, c.red),
      ...[-2.65, -1.69].map((x) =>
        box(x, s * 1.03 - 0.07, 1.16, 0.06, 0.14, 0.21, c.darkRed),
      ),
    ]),
    ...[g.trailingAxle, ...g.axles, g.leadingAxle].map((x) =>
      box(x - 0.06, -0.66, 1.1, 0.12, 1.32, 0.23, c.darkRed),
    ),
    box(-end - 0.08, -1.29, 0.9, 0.16, 2.58, 0.28, c.red),
    tube(p(-4.84, -0.9, 0.52), p(-4.84, 0.9, 0.52), 0.19, c.red),
  ]);
}
function splasher(s: number, x: number) {
  const side = s > 0 ? 0.66 : -0.96;
  const arc = (i: number, r: number): [number, number] => {
    const a = (0.25 + i / 24) * Math.PI;
    return [x + r * Math.cos(a), g.radius + r * Math.sin(a)];
  };
  return t11Part('splasher:' + x + ':' + s, [
    ...edge(s, arc),
    ...extrude(
      Array.from({ length: 13 }, (_, i) => arc(i, 0.86)),
      s > 0 ? 0.96 : -1,
      0.04,
      c.green,
    ),
    ...Array.from({ length: 12 }, (_, i) =>
      extrude(
        [arc(i, 0.82), arc(i, 0.86), arc(i + 1, 0.86), arc(i + 1, 0.82)],
        side,
        0.3,
        c.green,
      ),
    ).flat(),
  ]);
}
function filling(s: number) {
  return t11Part('water-tank:' + s, [
    box(-0.49, s * 0.99 - 0.21, 1.39, 0.6, 0.42, 0.81, c.green),
    box(-0.49, s * 0.99 - 0.21, 2.2, 0.6, 0.42, 0.045, c.black),
    box(-2.15, s * 0.63 - 0.15, 1.4, 2.27, 0.3, 0.28, c.green),
    ...[1.74, 1.94, 2.27].map((z) =>
      tube(p(-2.15, s * 0.82, z), p(0.21, s * 0.82, z - 0.08), 0.025, c.green),
    ),
    box(0.17, s * 0.82 - 0.03, 1.4, 0.05, 0.06, 0.81, c.green),
  ]);
}
export function cabCorner(
  x: number,
  z: number,
  dx: number,
  dz: number,
  y: number,
) {
  const arc = Array.from({ length: 6 }, (_, i): [number, number] => [
    x + dx * (1 - Math.cos((i * Math.PI) / 10)),
    z + dz * (1 - Math.sin((i * Math.PI) / 10)),
  ]);
  return extrude([[x, z], ...arc], y, 0.07, c.green);
}
function edge(s: number, arc: (i: number, r: number) => [number, number]) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = arc(i, 0.86),
      b = arc(i + 1, 0.86);
    return tube(
      p(a[0], s * 1.005, a[1]),
      p(b[0], s * 1.005, b[1]),
      0.016,
      c.greenLight,
    );
  });
}
function windowCorners(y: number) {
  return [
    ...[-4.24, -3.29].flatMap((x, i) =>
      cabCorner(x, 3.32, i ? -0.13 : 0.13, -0.13, y),
    ),
    ...[-2.97, -2.59].flatMap((x, i) => [
      ...cabCorner(x, 3.29, i ? -0.08 : 0.08, -0.08, y),
      ...cabCorner(x, 2.62, i ? -0.08 : 0.08, 0.08, y),
    ]),
  ];
}
function wall(s: number) {
  const y = s * 1.235 - 0.035;
  const panel = (x: number, end: number, z: number, h: number) =>
    box(x, y, z, end - x, 0.07, h, c.green);
  return t11Part('cab-side:' + s, [
    panel(rear, -4.24, 1.4, 2.09),
    panel(-3.49, -3.29, 1.4, 1.11),
    panel(-4.24, -4.21, 1.4, 1.11),
    panel(-3.29, -2.97, 1.4, 2.09),
    panel(-2.59, front, 1.4, 2.09),
    panel(-4.24, -3.29, 3.32, 0.17),
    panel(-2.97, -2.59, 1.4, 1.22),
    panel(-2.97, -2.59, 3.29, 0.2),
    {
      ...box(-2.97, y + 0.02, 2.62, 0.38, 0.03, 0.67, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    ...windowCorners(y),
    ...[-4.24, -3.29].map((x) =>
      tube(p(x, s * 1.302, 1.39), p(x, s * 1.302, 2.69), 0.022, c.green),
    ),
    ...lining(-3.2, front - 0.09, s * 1.277, 1.51, 2.42),
    ...lining(c.frameRear - d + 0.1, rear - 0.1, s * 1.297, 1.51, 2.42),
  ]);
}
function move(q: Part, x: number, z = 0) {
  return { ...q, origin: p(q.origin.x + x, q.origin.y, q.origin.z + z) };
}
function berlinPart(q: Part) {
  const s = q.id.endsWith(':-1') ? -1 : 1;
  if (q.id.startsWith('t11:cab-side')) return wall(s);
  if (q.id.startsWith('t11:cab-door'))
    return move(q, -cityOffsets.t51.cab, -T51_DROP);
  if (q.id === 't11:cab-wall:1' || q.id === 't11:cab-interior')
    return move(q, front - c.cabFront, -T51_DROP);
  if (q.id === 't11:cab-floor')
    return t11Part('cab-floor', [
      box(rear, -1.24, 1.365, front - rear, 2.48, 0.035, c.black),
    ]);
  if (q.id === 't11:cab-roof')
    return t11Part(
      'cab-roof',
      t11CabRoof(rear - 0.05, front + 0.08, 1.39, 3.49, 0.25),
    );
  if (/^t11:(cab-|ventilator|coal-|bunker-)/.test(q.id))
    return move(q, -d, -T51_DROP);
  if (q.id.startsWith('t11:lamp:'))
    return move(q, q.id.startsWith('t11:lamp:1') ? d : -d);
  if (q.id.startsWith('t11:water-neck'))
    return move(q, -0.18, cityOffsets.t51.water);
  if (q.id.startsWith('t11:water-tank')) return filling(s);
}
export function berlinBody(parts: Part[]) {
  return [
    ...parts.flatMap((q) => berlinPart(q) ?? []),
    ...berlinBoiler(),
    ...[-1, 1].flatMap((s) => g.axles.map((x) => splasher(s, x))),
  ];
}
