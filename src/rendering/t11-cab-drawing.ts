import { fittings } from './t11-cab-pipes';
import { t11Profile } from '../shared/cab-profile';
import { cabModel } from './cab-model';
import { t11Layout } from './t11-cab-layout';
import { t11Backhead } from './t11-backhead';
import { angles, pivots, labels, gauges } from './t11-cab-controls';
import { T11 } from './t11-spec';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { CAB_INSIDE as paint, CAB_FLOOR } from './cab-interior';
import { axle, ebony, iron, nickel } from './cab-hardware';

const rear = T11.cabRear + 0.078,
  front = T11.cabFront - 0.009;
function lining() {
  const at = (i: number, x: number) => {
    const y = i * 0.15;
    return p(x, y, 3.875 - 0.13 * y * y);
  };
  return Array.from({ length: 16 }, (_, i) => {
    const a = i - 8,
      b = a + 1;
    return [
      surface(
        [at(a, rear), at(b, rear), at(b, front), at(a, front)],
        paint,
        'timber',
      ),
      tube(at(a, rear), at(a, front), 0.004, 0x847b65),
      ...[-3.61, -2.45].map((x) => tube(at(a, x), at(b, x), 0.019, iron)),
    ];
  }).flat();
}
function edge(x: number, y: number, i: number) {
  const a = (i * Math.PI) / 16,
    dy = Math.cos(a),
    dz = Math.sin(a);
  const d = Math.min(0.34 / Math.abs(dy), 0.405 / Math.abs(dz));
  return p(x, y + dy * d, 3.2 + dz * d);
}
function frame(x: number, y: number) {
  const at = (i: number, d: number) =>
    p(
      x,
      y + (0.182 + d) * Math.cos((i * Math.PI) / 16),
      3.2 + (0.284 + d) * Math.sin((i * Math.PI) / 16),
    );
  return Array.from({ length: 32 }, (_, i) => {
    const a = at(i, 0.032);
    return [
      surface(
        [at(i, 0.005), at(i + 1, 0.005), at(i + 1, 0.061), at(i, 0.061)],
        ebony,
        'iron',
      ),
      surface(
        [at(i, 0.061), at(i + 1, 0.061), edge(x, y, i + 1), edge(x, y, i)],
        paint,
        'iron',
      ),
      ...(i % 4 ? [] : [axle(x + 0.009, a.y, a.z, 0.009, 0.018, nickel)]),
    ];
  }).flat();
}
function trim() {
  return [
    ...lining(),
    box(rear, -1.19, 1.599, front - rear, 2.38, 0.012, CAB_FLOOR, 'timber'),
    box(rear, -1.175, 1.61, 0.043, 2.35, 1.16, paint, 'iron'),
    box(rear, -1.163, 2.715, 0.103, 2.326, 0.048, iron),
    box(rear + 0.042, -0.442, 1.615, 0.065, 0.884, 0.598, ebony, 'iron'),
    ...[-1, 1].flatMap(side),
    ...end(front),
    ...end(rear),
  ];
}
function end(x: number) {
  return [
    box(x - 0.003, -0.529, 2.77, 0.006, 1.058, 0.847, paint, 'iron'),
    box(x - 0.003, -1.2, 3.586, 0.006, 2.4, 0.076, paint, 'iron'),
    box(x - 0.003, -1.2, 2.75, 0.006, 2.4, 0.068, paint, 'iron'),
    ...Array.from({ length: 16 }, (_, i) => {
      const at = (y: number) => p(x, y, 3.875 - 0.13 * y * y);
      const y = (i - 8) * 0.15;
      return surface(
        [p(x, y, 3.65), p(x, y + 0.15, 3.65), at(y + 0.15), at(y)],
        paint,
        'timber',
      );
    }),
  ];
}
function side(s: number) {
  return [
    ...frame(front, s * 0.86),
    ...frame(rear, s * 0.86),
    box(
      rear,
      1.18 * s - 0.013,
      3.474,
      front - rear,
      0.026,
      0.179,
      paint,
      'timber',
    ),
    ...post(s),
  ];
}
const cab = (cutaway: boolean) =>
  cabModel({
    id: t11Profile.id,
    center: t11Layout.center,
    fixed: () => [
      ...(cutaway ? [] : trim()),
      ...t11Backhead(),
      ...gauges(),
      ...fittings(),
    ],
    lettering: labels,
    pivots,
    angles,
  });
export const createT11Cab = cab(false);
export const createT11Cutaway = cab(true);
function post(s: number) {
  const y = s * 0.52,
    x = rear + 0.05;
  return [
    tube(p(x, y, 1.62), p(x, y, 3.65), 0.027, iron),
    ...[2.26, 2.69, 3.49].map((z) =>
      axle(x + 0.026, y, z, 0.041, 0.046, nickel),
    ),
  ];
}
