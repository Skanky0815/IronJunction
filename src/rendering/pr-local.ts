import { pwiPaint } from './pr-pwi';
import { postPaint, postRail } from './pr-packpost';
import {
  numberX,
  prClass,
  prLocal,
  prShort,
  prCovered,
  type PrLocalKey,
} from '../shared/pr-local';
import { glazed, WAGON_GLASS } from './wagon-glass';
import { bayGreen, pane } from './bay-express';
import { prussianSpokeColor } from './express-coach-bogies';
import { EXPRESS } from './express-coach-spec';
import { roofPaint, roofZ } from './local-roof-cap';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const olive = 0x555344,
  brown = 0x926256,
  black = 0x232527,
  sand = EXPRESS.roof;
const paint = { '1': olive, '2': olive, '3': brown, '4': 0x737572 };
const bodyColor = (v: PrLocalKey, x: number) =>
  v === 'prPwi99'
    ? pwiPaint
    : v === 'prPPost86'
      ? postPaint(x)
      : paint[prClass(v, x)];
function paired(v: PrLocalKey) {
  return (
    v === 'prBCi86' ||
    v === 'prCi86b' ||
    v.startsWith('prABi') ||
    v.startsWith('prBCi91') ||
    v === 'prDi94' ||
    v === 'prBCi86I1'
  );
}
function shortCoach(v: PrLocalKey) {
  return Object.hasOwn(prShort, v) || Object.hasOwn(prCovered, v);
}
function framedBays(v: PrLocalKey) {
  return paired(v) || shortCoach(v);
}
function bay(v: PrLocalKey, s: number, x: number) {
  const { half, centers } = prLocal[v];
  const i = centers.indexOf(x);
  const a = i ? (centers[i - 1] + x) / 2 : -half,
    b = i + 1 < centers.length ? (x + centers[i + 1]) / 2 : half;
  const w = b - a,
    pair = paired(v);
  const span = pair ? 1.13 : 0.72;
  const panel = (a: number, l: number, z: number, h: number) =>
    box(a, s * 1.51 - 0.04, z, l, 0.08, h, bodyColor(v, x), 'coachPaint');
  return [
    panel(a, w, 1.13, 0.95),
    panel(a, w, 3, 0.155),
    panel(a, x - a - span / 2, 2.08, 0.92),
    panel(x + span / 2, b - x - span / 2, 2.08, 0.92),
    ...(pair ? [panel(x - 0.055, 0.11, 2.08, 0.92)] : []),
    ...(pair ? [x - 0.31, x + 0.31] : [x]).flatMap((a) =>
      pane(a, pair ? 0.51 : span, s * 1.55, 2.08, 3, false, 0xd7a557),
    ),
    ...(framedBays(v) ? mouldings(x, s, span) : []),
  ];
}
function mouldings(x: number, s: number, span: number) {
  const edge = span / 2 + 0.035;
  return [
    ...[-1, 1].map((d) =>
      box(
        x + d * edge - 0.021,
        s * 1.56 - 0.015,
        1.18,
        0.042,
        0.03,
        1.93,
        black,
      ),
    ),
    ...[2.03, 3].map((z) =>
      box(
        x - edge - 0.06,
        s * 1.578 - 0.016,
        z,
        2 * edge + 0.12,
        0.032,
        0.045,
        black,
      ),
    ),
  ];
}
function waistRail(v: PrLocalKey, s: number) {
  const { half: h, centers: xs } = prLocal[v];
  const cuts = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
  return [
    box(-h, s * 1.56 - 0.016, 2.03, 2 * h, 0.032, 0.042, black),
    ...cuts
      .filter((x) => Math.abs(x - numberX(v)) > 0.01)
      .map((x) =>
        box(x - 0.018, s * 1.56 - 0.015, 1.18, 0.036, 0.03, 0.85, black),
      ),
  ];
}
export function prWall(v: PrLocalKey, s: number) {
  const { half: h, centers } = prLocal[v];
  const sign = numberX(v);
  return [
    ...centers.flatMap((x) => bay(v, s, x)),
    ...(framedBays(v) ? [] : waistRail(v, s)),
    box(sign - 0.205, s * 1.572 - 0.014, 2.746, 0.41, 0.028, 0.218, 0xb79552),
    box(sign - 0.189, s * 1.589 - 0.008, 2.762, 0.378, 0.016, 0.186, black),
    ...[1.14, 3.102].map((z) =>
      box(-h, s * 1.56 - 0.02, z, 2 * h, 0.04, 0.045, black),
    ),
    ...wallEnds(v, s),
  ];
}
function lantern(v: PrLocalKey) {
  const { half: h, lamps } = prLocal[v];
  const l = h - 0.16;
  if (v === 'prPPost86')
    return [
      ...crown(v, h + 0.4, l + 0.4).map((q) =>
        q.kind === 'surface'
          ? { ...q, points: q.points.map((r) => p(r.x - 0.4, r.y, r.z)) }
          : { ...q, from: p(q.from.x - 0.4, q.from.y, q.from.z) },
      ),
      ...lights(lamps),
      ...postRail(),
    ];
  return [...crown(v, h, l), ...lights(lamps)];
}
function skylights(v: PrLocalKey, l: number, s: number) {
  const bays = prLocal[v].centers.length;
  const width = (2 * l) / bays;
  return Array.from({ length: bays }, (_, i) => {
    const offset = v === 'prPPost86' ? 0.4 : 0;
    const pitch = width + ((i < bays / 2 ? 1 : -1) * 2 * offset) / bays;
    const x = offset + pitch * (i + 0.5 - bays / 2);
    const color = bodyColor(v, x);
    return [
      box(x - pitch / 2, s * 0.5 - 0.015, 3.49, pitch, 0.03, 0.325, color),
      ...[-1, 1].map((d) => {
        const center = x + d * pitch * 0.16;
        const edge = pitch * 0.135;
        const at = (u: number, z: number) => p(center + u, s * 0.52, z);
        const face = [
          at(-edge, 3.577),
          at(edge, 3.577),
          at(edge, 3.742),
          at(-edge, 3.742),
        ];
        return surface(s > 0 ? face.reverse() : face, 0x40484a);
      }),
    ];
  }).flat();
}
function crown(v: PrLocalKey, h: number, l: number) {
  const at = (x: number, i: number) => p(x, i * 0.19, 3.9 - 0.011 * i * i);
  return [
    ...[-1, 1].flatMap((s) => [
      ...skylights(v, l, s),
      box(-l, s * 0.5 - 0.021, 3.765, 2 * l, 0.042, 0.055, sand),
      box(s * l - 0.021, -0.51, 3.5, 0.042, 1.02, 0.32, bodyColor(v, s)),
    ]),
    ...[-1, 1].map((d) =>
      box(-h, d * 0.55 - 0.025, 3.8, 2 * h, 0.05, 0.035, sand),
    ),
    ...capPanels(v, l, h, at),
  ];
}
function capPanels(
  v: PrLocalKey,
  l: number,
  h: number,
  at: (x: number, i: number) => ReturnType<typeof p>,
) {
  return [-3, -2, -1, 0, 1, 2].flatMap((i) => [
    ...[-1, 1].map((d) =>
      surface(
        [
          at(l * d, i),
          at(l * d, i + 1),
          p(l * d, (i + 1) * 0.19, 3.8),
          p(l * d, i * 0.19, 3.8),
        ],
        bodyColor(v, d),
      ),
    ),
    surface(
      [at(-h, i), at(h, i), at(h, i + 1), at(-h, i + 1)],
      sand,
      'coachRoof',
    ),
  ]);
}
function lights(lamps: number[]) {
  return [
    ...lamps.flatMap((x) => [
      tube(p(x, 0, 3.88), p(x, 0, 3.95), 0.105, black),
      tube(p(x, 0, 3.95), p(x, 0, 4.035), 0.054, black),
      tube(p(x, 0, 4.03), p(x, 0, 4.055), 0.083, black),
    ]),
  ];
}
export function frontScreen(e: number, beam: number) {
  const x = e * (beam - 0.035);
  const end = (y: number, z: number, w: number, h: number) =>
    box(x - 0.03, y, z, 0.06, w, h, brown, 'coachPaint');
  return [
    ...[-1, 1].flatMap((s) => [
      end(s * 0.84 - 0.45, 1.205, 0.9, 0.92),
      ...[0.43, 1.25].map((y) => end(s * y - 0.04, 2.125, 0.08, 0.88)),
      glazed(
        box(x - 0.01, s * 0.84 - 0.37, 2.125, 0.02, 0.74, 0.88, WAGON_GLASS),
      ),
      box(x - 0.04, s * 0.84 - 0.45, 2.1, 0.08, 0.9, 0.04, black),
    ]),
    end(-1.29, 3.005, 2.58, 0.13),
    ...[-1, 1].map((s) =>
      box(
        Math.min(x, e * (beam - 0.8)),
        s * 1.295 - 0.037,
        3.22,
        0.765,
        0.074,
        roofZ(1.332) - 0.012 - 3.22,
        brown,
      ),
    ),
    ...vestibuleGable(x),
  ];
}
function vestibuleGable(x: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i - 4) * 0.3225,
      b = a + 0.3225;
    return surface(
      [
        p(x, a, 3.13),
        p(x, b, 3.13),
        p(x, b, roofZ(b) - 0.02),
        p(x, a, roofZ(a) - 0.02),
      ],
      brown,
    );
  });
}
export function vestibuleLeaf(e: number, s: number) {
  const x = e > 0 ? -0.75 : 0;
  const panel = (a: number, z: number, w: number, h: number) =>
    box(x + a, -0.026, z, w, 0.052, h, brown, 'coachPaint');
  return [
    panel(0, 1.205, 0.75, 0.91),
    panel(0, 2.98, 0.75, 0.24),
    ...[0, 0.65].map((a) => panel(a, 2.115, 0.1, 0.865)),
    glazed(box(x + 0.1, -0.01, 2.115, 0.55, 0.02, 0.865, WAGON_GLASS)),
    box(x, -0.033, 2.095, 0.75, 0.066, 0.04, black),
    box(-e * 0.64 - 0.065, s * 0.055 - 0.03, 1.94, 0.13, 0.06, 0.035, 0xd7a557),
  ];
}
function lowRoof(shape: Part['shapes'][number]) {
  const lower = ({ x, y, z }: ReturnType<typeof p>) => {
    const drop = z > 3.56 ? 0.1 : 0.1 * (1 - (y / 1.6) ** 2);
    return p(x, y, z <= 3.13 ? z : z - drop);
  };
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map(lower) };
  if (shape.kind === 'tube')
    return { ...shape, from: lower(shape.from), to: lower(shape.to) };
  const center = shape.from.y + shape.size.y / 2;
  const from = lower({ ...shape.from, y: center });
  return { ...shape, from: { ...shape.from, z: from.z } };
}
export function prPaint(parts: Part[], v: PrLocalKey) {
  return parts.map((part) => {
    const shapes = paintedShapes(part, v);
    if (part.id.endsWith(':roof')) shapes.push(...lantern(v));
    if (
      shortCoach(v) &&
      (part.id.endsWith(':roof') || part.id.startsWith('local:deck:'))
    )
      return { ...part, shapes: shapes.map(lowRoof) };
    return { ...part, shapes };
  });
}

function wallEnds(v: PrLocalKey, s: number) {
  const { half: h, centers } = prLocal[v];
  return [-1, 1].flatMap((d) => [
    box(
      d * (h - 0.04) - 0.025,
      s * 1.56 - 0.018,
      1.15,
      0.05,
      0.036,
      1.98,
      black,
    ),
    box(
      d * centers[centers.length - 1] - 0.119,
      s * 1.57 - 0.014,
      1.49,
      0.238,
      0.028,
      0.32,
      black,
    ),
  ]);
}

function paintedShapes(part: Part, v: PrLocalKey) {
  return part.shapes.map((shape) => {
    if (part.id.startsWith('local:wheel-spokes:'))
      return { ...shape, color: prussianSpokeColor };
    if (shape.color === roofPaint)
      return shape.kind === 'surface'
        ? { ...shape, color: sand, material: 'coachRoof' as const }
        : { ...shape, color: sand };
    if (
      shape.color === brown &&
      (part.id.startsWith('local:deck:') || part.id.startsWith('local:gate:'))
    )
      return {
        ...shape,
        color: bodyColor(v, Number(part.id.split(':')[2]) * 2),
      };
    if (shape.color !== bayGreen) return shape;
    const x =
      part.origin.x +
      (shape.kind === 'surface' ? shape.points[0].x : shape.from.x);
    return { ...shape, color: bodyColor(v, x) };
  });
}
