import { panelContour, panelDivider } from './prussian-panel';
import { P32 as g } from '../shared/s1-geometry';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';

const rear = -6.36,
  front = -2.11,
  base = 1.24,
  top = g.tankTop;
export const deckShift = point(g.water.x + 6.31, 0, top - 2.74);

const rim: [number, number][] = [
  [rear, base],
  [front, base],
  [front, 2.24],
  [front - 0.02, 2.34],
  [front - 0.08, 2.43],
  [front - 0.17, 2.48],
  [front - 0.26, top],
  [rear, top],
];
function panel(s: number, divided: boolean) {
  const y = s * 1.31;
  const border = [
    [rear + 0.08, 1.32],
    [front - 0.08, 1.32],
    [front - 0.08, 2.24],
    [front - 0.11, 2.34],
    [front - 0.19, 2.4],
    [front - 0.28, 2.42],
    [rear + 0.08, 2.42],
  ];
  return [
    ...sidePrism(rim, y + 0.03, y - 0.03, c.green),
    ...panelContour(border, s * 1.346),
    ...(divided
      ? [-5.29, -3.19].flatMap((x) => panelDivider(x, s * 1.346, 1.32, 2.42))
      : []),
    box(rear - 0.1, s * 1.16 - 0.025, base, 0.05, 0.05, 1.23, c.green),
    tube(
      point(rear - 0.09, s * 1.16, 2.4),
      point(rear, s * 1.16, 2.4),
      0.025,
      c.green,
    ),
  ];
}

function bunker() {
  const row = (x: number, z: number, h: number) => [
    point(x, -1.28, z),
    point(x, 0, h),
    point(x, 1.28, z),
  ];
  const rows = [
    row(-4.57, top, top),
    row(g.coal.x, 2.47, g.coal.z),
    row(-3.33, 2.42, 2.61),
    row(front - 0.08, 2.21, 2.24),
  ];
  return rows.slice(1).flatMap((b, i) =>
    [0, 1].map((j) => ({
      ...surface([rows[i][j], b[j], b[j + 1], rows[i][j + 1]], c.black),
      material: 'coal' as const,
    })),
  );
}

export function compactTender(divided: boolean) {
  return [
    g3Part(
      'tender-tank',
      [
        box(-4.57, -1.28, base, 4.57 + front, 2.56, 0.97, c.green),
        box(front - 0.08, -1.28, 2.21, 0.08, 2.56, 0.04, c.green),
        ...[-1, 1].flatMap((s) => panel(s, divided)),
      ],
      'tender',
    ),
    g3Part('tender-coal', bunker(), 'tender'),
    g3Part(
      'tender-deck',
      [
        box(g.rear, -1.34, 1.17, g.tenderFront - g.rear, 2.68, 0.07, c.red),
        box(g.rear, -1.33, 1.24, rear - g.rear, 2.66, 0.018, c.black),
        box(rear - 0.24, -0.5, base, 0.24, 1, 0.49, c.green),
        ...[1.41, 1.79, 2.17].map((z) =>
          box(rear - 0.22, -1.17, z, 0.22, 0.46, 0.04, c.black),
        ),
      ],
      'tender',
    ),
  ];
}
