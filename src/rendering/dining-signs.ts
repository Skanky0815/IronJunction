import {
  isCiwlStudy,
  ciwlStudies,
  type CiwlStudy,
} from '../shared/ciwl-studies';
import { diningCars, type Dining } from '../shared/dining-coaches';
import { expressModelX } from './express-coach-layout';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const lions = [
  [-0.09, -0.05],
  [-0.032, -0.04],
  [-0.048, 0.01],
  [-0.018, 0.06],
  [-0.055, 0.05],
  [-0.08, 0.095],
  [-0.127, 0.07],
  [-0.113, 0.024],
  [-0.155, -0.045],
  [-0.174, -0.004],
  [-0.18, -0.06],
  [-0.139, -0.09],
];
const ciwlTitle = 'INTERNATIONALE   EISENBAHN-SCHLAFWAGEN-GESELLSCHAFT';
const gold = 0xe6c37e;
export function diningEmblem(s: number) {
  const at = (i: number, r: number) =>
    point(
      0.31 * r * Math.cos((i * Math.PI) / 12),
      1.517 * s,
      1.762 + 0.236 * r * Math.sin((i * Math.PI) / 12),
    );
  return [
    ...Array.from({ length: 24 }, (_, i) =>
      surface(
        [at(i, 1), at(i + 1, 1), at(i + 1, 0.84), at(i, 0.84)],
        i % 3 ? gold : 0xb69256,
      ),
    ),
    ...[-1, 1].map((d) =>
      surface(
        lions.map(([x, z]) => point(x * d, s * 1.52, 1.76 + z)),
        gold,
      ),
    ),
  ];
}
function signWriter(
  labels: ReturnType<typeof createLegends>,
  v: Dining | CiwlStudy,
  s: number,
  angle: number,
) {
  const ciwl = v !== 'wr6u';
  return (text: string, x: number, z: number, h: number, spacing: number) =>
    labels.add(
      {
        text,
        fill: ciwl ? gold : 0xffe6bb,
        anchor: [0.5, 0.5],
        font: ciwl ? 'serif' : 'plain',
        letterSpacing: spacing,
      },
      wallSpec(point(expressModelX(v, x), s * 1.524, z), angle, s, h / 32),
    );
}
export function diningSigns(
  car: Container,
  v: Dining | CiwlStudy,
  angle: number,
  flat: boolean,
  number?: string,
) {
  const labels = createLegends(car, flat, 0.13);
  const ciwl = v !== 'wr6u',
    serial =
      number?.match(/\d+$/)?.[0] ??
      (isCiwlStudy(v) ? ciwlStudies[v] : diningCars[v]).number;
  for (const s of [-1, 1]) {
    const add = signWriter(labels, v, s, angle);
    for (const end of [-1, 1]) {
      const title = isCiwlStudy(v) ? ciwlStudies[v].title : 'SPEISEWAGEN';
      const x = end * (v === 'ciwl1180' ? 6.44 : 5.99);
      add(title, x, 1.795, ciwl ? 0.166 : 0.19, 3);
      add(ciwl ? 'N° ' + serial + ' D' : serial, end * 7.31, 1.514, 0.117, 1);
    }
    if (ciwl) {
      add(ciwlTitle, 0, 3.295, 0.16, 7);
      add('WL', 0, 1.758, 0.086, 0);
    } else {
      add('DESG', 5.38, 3.004, 0.099, 1);
      add(serial, 5.38, 2.86, 0.107, 1);
    }
  }
  labels.mount();
}
