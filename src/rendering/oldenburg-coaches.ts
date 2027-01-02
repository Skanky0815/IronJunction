import { oldC, numberX } from '../shared/pr-local';
import { type Part, point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { brakeCabInterior, brakeCabGlass } from './brake-cab-interior';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
import { bayGreen } from './bay-express';
import { cap, roofPaint } from './local-roof-cap';

const red = 0x744436,
  iron = 0x292a28,
  grey = 0x99978c;
export const oldCabHalfWidth = 0.65;
const sides = [-1, 1];
function cabinSide(s: number) {
  const y = s * oldCabHalfWidth;
  return [
    box(0, y - 0.035, 1.98, 0.69, 0.07, 0.87, red, 'coachPaint'),
    box(0, y - 0.035, 3.37, 0.69, 0.07, 0.32, red, 'coachPaint'),
    ...[0, 0.545].map((x) => box(x, y - 0.035, 2.85, 0.145, 0.07, 0.52, red)),
    ...brakeCabGlass(p(0.145, y, 2.85), 0.4, 0.52, 'y'),
    ...[0, 0.56].map((x) => tube(p(x, y, 0.64), p(x, y, 1.97), 0.026, iron)),
    ...[0, 1, 2, 3, 4].map((i) =>
      box(-0.02, y - 0.065, 0.73 + i * 0.26, 0.6, 0.13, 0.04, iron),
    ),
  ];
}
function cabin(): Part[] {
  const origin = p(oldC.half - 0.02);
  return [
    {
      id: 'local:brakehouse',
      parent: 'local',
      origin,
      shapes: [
        box(-0.03, -0.74, 1.91, 0.76, 1.48, 0.07, iron),
        box(0.02, -0.62, 3.155, 0.055, 1.24, 0.535, red, 'coachPaint'),
        box(0.635, -0.62, 1.98, 0.055, 1.24, 1.71, red, 'coachPaint'),
        box(-0.06, -0.73, 3.69, 0.81, 1.46, 0.085, iron),
        ...sides.flatMap(cabinSide),
      ],
    },
    brakeCabInterior(
      'local:brake-interior',
      'local',
      p(origin.x + 0.24, 0, 1.98),
    ),
  ];
}
function oldPaint(part: Part) {
  return {
    ...part,
    shapes: part.shapes.map((s) =>
      s.color === bayGreen
        ? { ...s, color: red }
        : s.color === roofPaint
          ? { ...s, color: grey }
          : s,
    ),
  };
}
export function oldBody(parts: Part[]) {
  const body = parts.filter((p) => p.id !== 'local:hand-brake').map(oldPaint);
  if (body.some((p) => p.id === 'local:oldC:roof'))
    body.push({
      id: 'local:vents',
      parent: 'local',
      origin: p(),
      shapes: oldC.centers.flatMap((x) => cap(x, false)),
    });
  return [...body, ...cabin()];
}
export function oldLegends(
  car: Container,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = createLegends(car, flat, 0.12);
  for (const s of sides) {
    const add = (text: string, x: number, z: number, h: number) =>
      labels.add(
        { text, fill: 0xffe6bc, anchor: [0.5, 0.5] },
        wallSpec(p(x, 1.6 * s, z), angle, s, h / 32),
      );
    for (const x of oldC.centers) add('3', x, 1.82, 0.21);
    add(number.match(/\d+$/)?.[0] ?? number, numberX('oldC'), 2.86, 0.13);
    add('G.O.E.', numberX('oldC'), 1.64, 0.12);
  }
  labels.mount();
}
