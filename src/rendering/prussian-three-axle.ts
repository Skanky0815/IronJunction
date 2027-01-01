import { pane } from './bay-express';
import { lining } from './coach-lining';
import { EXPRESS } from './express-coach-spec';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { regionalCoach } from './regional-coach';
import {
  prussianStudies,
  type PrussianStudy,
  type PrussianStudySpec as Spec,
  classBoundary as split,
  platformWindows as windows,
  platformGrade,
  prussianAdditions,
  studyFor,
  type AdditionalPrussian,
} from '../shared/prussian-three-axle';

const iron = 0x262727,
  gold = 0xd6ac53;
const signs = [-1, 1];
const historicWindows = [-4.01, -3.3, -1.98, -1.27, 0.15, 1.52, 2.95, 3.66];
const at = (key: PrussianStudy) => (key === 'ab' ? historicWindows : windows);
export const plateX = (key: PrussianStudy) => (key === 'ab' ? -0.56 : 0);
function windowRow(key: PrussianStudy, side: number, end: number) {
  const spec = prussianStudies[key],
    y = side * 1.45;
  const xs = at(key);
  return xs.flatMap((x, i) => {
    const left = i ? (xs[i - 1] + x) / 2 : -end,
      right = i === xs.length - 1 ? end : (x + xs[i + 1]) / 2;
    const wc = key === 'ab' ? i === 5 : i === (key === 'cd' ? 3 : 2);
    const w = wc ? 0.48 : key === 'ab' ? 0.5 : 0.79;
    const wall = (a: number, b: number) => {
      const color = spec.colors[a < split(key) ? 0 : 1];
      return box(
        a,
        y - side * 0.04 - 0.04,
        2.21,
        b - a,
        0.08,
        0.96,
        color,
        'coachPaint',
      );
    };
    return [
      wall(left, x - w / 2),
      wall(x + w / 2, right),
      ...pane(x, w, y, 2.21, 3.17, wc, 0x6a5139),
    ];
  });
}
function sidePanels(key: PrussianStudy, s: number, end: number) {
  const { colors } = prussianStudies[key],
    y = s * 1.45,
    face = s * 1.49;
  const edge = split(key);
  const panel = (a: number, b: number, c: number) => [
    box(a, y - s * 0.04 - 0.04, 1.3, b - a, 0.08, 0.91, c, 'coachPaint'),
    box(a, y - s * 0.04 - 0.04, 3.17, b - a, 0.08, 0.26, c, 'coachPaint'),
  ];
  return [
    ...panel(-end, edge, colors[0]),
    ...panel(edge, end, colors[1]),
    ...windowRow(key, s, end),
    lining(face, -end, 2.16, 2 * end, 0.047, iron),
    lining(face, plateX(key) - 0.315, 2.89, 0.63, 0.26, gold),
    lining(face + s * 0.006, plateX(key) - 0.3, 2.905, 0.6, 0.23, 0x39362e),
    ...[-3.8, 3.8].map((x) => lining(face, x - 0.117, 1.62, 0.234, 0.31, iron)),
    ...(key === 'ab' ? firstClass(face, end) : []),
  ];
}
function firstClass(y: number, end: number) {
  return [
    ...[1.37, 3.34].map((z) => lining(y, 2.34, z, end - 2.4, 0.025, gold)),
    ...[2.34, end - 0.08].map((x) => lining(y, x, 1.37, 0.024, 1.99, gold)),
  ];
}
function benches(variant: AdditionalPrussian) {
  return prussianAdditions[variant].centers.flatMap((x) => {
    const grade = platformGrade(studyFor(variant), x);
    if (grade === '4') return longitudinalSeat(x);
    return transverseSeats(x, grade === '3' ? 0xa9744a : 0x5e3a32);
  });
}
function longitudinalSeat(x: number) {
  return signs.map((s) =>
    box(
      x - 0.64,
      s * 1.1 - 0.22,
      1.61,
      1.28,
      0.44,
      0.11,
      0x835338,
      'wagonInteriorWood',
    ),
  );
}
function transverseSeats(x: number, color: number) {
  return signs.flatMap((s) =>
    signs.flatMap((d) => [
      box(x + d * 0.44 - 0.19, s * 0.82 - 0.52, 1.58, 0.38, 1.04, 0.15, color),
      box(x + d * 0.61 - 0.035, s * 0.82 - 0.52, 1.72, 0.07, 1.04, 0.51, color),
    ]),
  );
}
function finish(part: Part, spec: Spec): Part {
  const color = spec.colors[part.id.split(':')[2] === '-1' ? 0 : 1];
  return {
    ...part,
    shapes: part.shapes.map((shape) => {
      if (part.id === 'express:roof-vents') return { ...shape, color: iron };
      if (part.id === 'express:clerestory' && shape.material === 'coachPaint')
        return { ...shape, color: 0xd9d7c6, material: 'wagonRoof' as const };
      if (shape.color === EXPRESS.roof) return { ...shape, color: 0xe9e6d9 };
      if (
        part.id === 'express:roof' &&
        shape.kind === 'surface' &&
        !shape.material
      )
        return { ...shape, color: spec.colors[shape.points[0].x < 0 ? 0 : 1] };
      if (
        part.id.startsWith('express:wall:') ||
        shape.material !== 'coachPaint'
      )
        return shape;
      return { ...shape, color };
    }),
  };
}
function endLadder(end: number) {
  const x = end * 5.79;
  return [
    ...signs.map((d) =>
      tube(point(x, d * 0.25, 1.26), point(x, d * 0.25, 3.77), 0.023, iron),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        point(x, -0.25, 1.38 + 0.29 * i),
        point(x, 0.25, 1.38 + 0.29 * i),
        0.018,
        iron,
      ),
    ),
  ];
}
export function prussianCoachParts(variant: AdditionalPrussian) {
  const key = studyFor(variant);
  const spec = prussianStudies[key];
  const parts = regionalCoach(variant, {
    ends: spec.ends,
    wall: (s, end) => sidePanels(key, s, end),
    interior: benches(variant),
  }).map((p) => finish(p, spec));
  if (spec.ends === 'closed')
    parts.push({
      id: 'express:end-ladder',
      parent: 'express',
      origin: point(0, 0.87),
      shapes: endLadder(-1),
    });
  return parts;
}
