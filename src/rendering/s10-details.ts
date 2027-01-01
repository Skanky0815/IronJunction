import { borries } from '../shared/s101-borries';
import { lowerCabWall, leadingDetails } from './s101-fittings';
import { point as p, type Part } from './modular/assembly';
import { sidePrism } from './g3-shapes';
import { box, tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
import { lining, prussianLine } from './prussian-tank-lining';
import { tenCabLift, type S10 } from '../shared/s3-geometry';

export function tenCab(parts: Part[], compound: boolean) {
  return parts.map((part) => {
    const s = part.id.endsWith(':-1') ? -1 : 1;
    return {
      ...part,
      origin: p(0, 0, tenCabLift),
      shapes: part.id.includes('cab-wall')
        ? [...part.shapes, ...panels(s, compound)]
        : part.shapes,
    };
  });
}
function panels(s: number, compound: boolean) {
  const y = 1.33 * s;
  return [
    box(-1.45, y - 0.02, 1.22, 1.13, 0.04, 0.39, c.green),
    box(-2.18, s * 1.183 - 0.025, 1.21, 0.14, 0.05, 1.02, c.green),
    ...(compound
      ? lowerCabWall(s)
      : [
          tube(
            p(-2.06, s * 1.382, 1.12),
            p(-2.06, s * 1.382, 3.35),
            0.022,
            c.black,
          ),
        ]),
    ...lining(-1.974, -0.39, s * 1.358, compound ? 1.091 : 1.291, 2.342),
    tube(p(-2.04, y, 2.405), p(-0.32, y, 2.405), 0.024, c.greenLight),
    ...(compound ? [] : [box(-2.11, y - 0.02, 1.181, 1.8, 0.04, 0.055, c.red)]),
  ];
}
function cylinderLining(s: number, compound: boolean) {
  const rim = (x: number) => p(x, s * 1.425, compound ? 1.455 : 1.89);
  if (!compound) return prussianLine([rim(5.21), rim(5.99)]);
  const edge = (x: number) => [
    rim(x),
    ...Array.from({ length: 7 }, (_, i) => {
      const a = 0.8 - i * 0.25;
      return p(
        x,
        s * (1.155 + 0.405 * Math.cos(a)),
        0.99 + 0.405 * Math.sin(a),
      );
    }),
  ];
  return prussianLine([...edge(5.24), ...edge(5.95).reverse(), rim(5.24)]);
}
export function tenCylinder(s: number, compound: boolean) {
  const top = compound ? 1.53 : 2;
  const y = s * 1.155;
  return [
    ...cylinderLining(s, compound),
    box(5.17, y - 0.258, 1.28, 0.86, 0.516, top - 1.28, c.green),
    box(5.14, y - 0.28, top - 0.052, 0.92, 0.56, 0.052, c.black),
    ...[-0.31, 0.31].map((dx) =>
      tube(p(5.6 + dx, y, top), p(5.6 + dx, y, top + 0.085), 0.049, c.red),
    ),
    ...[-0.23, 0.23].map((dx) =>
      tube(
        p(5.6 + dx, s * 1.4, top - 0.19),
        p(5.6 + dx, s * 1.45, top - 0.19),
        0.04,
        c.motion,
      ),
    ),
    tube(p(5.6, s * 1.38, 1.02), p(5.6, s * 1.58, 1.02), 0.085, c.greenLight),
  ];
}
export function tenFrame(s: number, spec: typeof S10) {
  const { deck, drivers, leading } = spec,
    y = s * 0.72;
  return [
    ...cabSupport(s),
    box(-1.71, y - 0.055, 1.31, leading[0] + 1.73, 0.11, 0.21, c.red),
    ...drivers
      .slice(1)
      .map((x) =>
        box(x - 1.17, y - 0.055, 1.485, 0.24, 0.11, deck - 1.52, c.red),
      ),
    ...leading.map((x) => box(x - 0.18, y - 0.1, 0.46, 0.36, 0.19, 0.3, c.red)),
    box(leading[0] - 0.41, y - 0.065, 0.73, 3.04, 0.13, 0.17, c.red),
    ...(spec.drive === 1 || spec === borries
      ? leadingDetails(s, spec === borries)
      : []),
  ];
}

export function cabSupport(s: number) {
  const y = s * 1.1;
  return [
    box(-2.045, y - 0.055, 0.83, 0.16, 0.11, 0.65, c.red),
    tube(p(-2.04, y, 1.44), p(-1.67, y, 1.12), 0.048, c.red),
    tube(p(-2.015, y, 0.89), p(-1.78, y, 0.35), 0.035, c.red),
    tube(p(-1.78, y, 0.35), p(-1.41, y, 0.35), 0.035, c.red),
    tube(p(-2.04, y, 1.36), p(-2.14, y, 0.98), 0.035, c.black),
  ];
}

export function tenFrontCover(step: number, front: number, triple = false) {
  const wingFoot = triple ? 9.02 : 8.72;
  return [
    box(wingFoot, -1.34, 1.1, front - wingFoot, 2.68, 0.083, c.red),
    box(wingFoot, -1.34, 1.183, front - wingFoot, 2.68, 0.012, c.black),
    ...sidePrism(
      [
        [step, 1.195],
        [step, 2.45],
        [8.62, 2.45],
        [8.65, 2.02],
        [wingFoot + 0.21, 1.27],
        [wingFoot + 0.21, 1.195],
      ],
      -0.645,
      0.645,
      c.black,
    ),
    box(wingFoot + 0.18, -0.67, 1.205, 0.064, 1.34, 0.055, c.black),
    ...[-1, 1].flatMap((s) => [
      ...tenWing(step, s, wingFoot),
      ...(triple ? [] : twinCovers(s)),
    ]),
    box(8.694, -0.15, 1.82, 0.065, 0.3, 0.056, c.black),
  ];
}

function tenWing(step: number, s: number, wingFoot: number) {
  return [
    ...sidePrism(
      [
        [step, 2.08],
        [step + 0.06, 2.08],
        [wingFoot + 0.06, 1.235],
        [wingFoot + 0.12, 1.195],
        [wingFoot, 1.195],
        [step, 2.005],
      ],
      s * 0.64,
      s * 1.35,
      c.black,
    ),
    tube(
      p(step + 0.04, s * 1.34, 2.065),
      p(wingFoot + 0.06, s * 1.34, 1.21),
      0.027,
      c.black,
    ),
  ];
}

function twinCovers(s: number) {
  const at = (x: number) => p(x, s * 0.34, 1.42);
  return [
    tube(at(8.862), at(8.91), 0.074, c.black),
    tube(at(8.91), at(8.926), 0.043, c.motion),
  ];
}
