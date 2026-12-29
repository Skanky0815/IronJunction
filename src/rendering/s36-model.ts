import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
import { S36, s36Offset, type S36Unit } from '../shared/s36-geometry';
import { s36Lamp, s36Anchors } from './s36-anchors';
import { servicePose, sandLid, waterLid, type S36Motion } from './s36-service';
import { s36Paint, type S36Finish, type S36Paint } from './s36-paint';
import {
  point as p,
  placeAssembly,
  transform,
  type Part,
} from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { black, gold, part, line, sides, trim, gear } from './s36-gear';
import { body } from './s36-body';
import { createLegends, wallSpec } from './lettering/lettering';
import { layoutText } from './lettering/glyph-layout';
import type { Container } from './scene';

function coal(fill: number) {
  const at = (i: number, j: number) =>
    p(
      -8.66 + i * 0.304,
      j * 0.19,
      2.94 +
        fill *
          (0.516 +
            0.225 * Math.sin((i * Math.PI) / 18) * (1 - (j * j) / 36) +
            0.051 * Math.sin(i * 37 + j * 18)),
    );
  return Array.from({ length: 18 }, (_, i) =>
    Array.from({ length: 12 }, (_, k) => {
      const j = k - 6,
        a = at(i, j),
        b = at(i + 1, j + 1);
      return [
        surface([a, at(i + 1, j), b], colors.coal, 'coal'),
        surface([a, b, at(i, j + 1)], colors.coalLight, 'coal'),
      ];
    }),
  ).flat(2);
}
function fittings(s: number, paint: S36Paint) {
  const y = s * 1.48;
  return part('tender-side:' + s, [
    ...(paint.lined ? trim(y, -9.88, 1.42, 6.91, 1.38) : []),
    ...ladder(s),
    tube(p(-2.87, y, 1.45), p(-2.87, y, 2.88), 0.035, gold),
    box(-2.86, s * 1.25 - 0.04, 1.68, 0.56, 0.08, 0.91, paint.body),
  ]);
}
function bunker(fill = 1) {
  return part(
    'bunker',
    [
      ...[-8.72, -3.16].map((x) =>
        box(x, -1.19, 2.92, 0.07, 2.38, 0.63, black),
      ),
      ...coal(fill),
      ...sides.flatMap((s) => [
        box(-8.72, s * 1.16 - 0.038, 2.88, 5.63, 0.076, 0.67, black),
        tube(p(-8.7, s * 1.16, 3.78), p(-3.13, s * 1.16, 3.78), 0.018, black),
        ...[-8.68, -7.3, -5.9, -4.5, -3.14].flatMap((x) => [
          tube(p(x, s * 1.16, 3.5), p(x, s * 1.16, 3.78), 0.017, black),
          surface(
            [p(x, s * 1.19, 2.89), p(x, s * 1.43, 2.89), p(x, s * 1.19, 3.54)],
            black,
          ),
        ]),
      ]),
    ],
    p(S36.bunkerShift),
  );
}
function tender(green: number) {
  return part('tender', [
    box(-10, -1.47, 1.27, 7.15, 2.94, 1.62, green),
    box(-10.025, -1.48, 1.22, 7.19, 2.96, 0.07, black),
    box(-10, -1.47, 2.89, 7.15, 2.94, 0.04, black),

    box(-2.86, -1.3, 1.6, 0.41, 2.6, 0.076, black),
  ]);
}
export function lamp(
  s: number,
  k: number,
  green: number,
  position = s36Lamp(s, k),
) {
  return part(
    'lamp:' + s + ':' + k,
    [
      box(-0.09, -0.105, -0.3, 0.18, 0.21, 0.23, black),
      tube(p(-0.116), p(0.116), 0.164, green),
      tube(p(s * 0.115), p(s * 0.131), 0.144, gold),
      tube(p(s * 0.13), p(s * 0.14), 0.121, colors.lamp),
      tube(p(0, 0, 0.139), p(0, 0, 0.265), 0.057, gold),
      ...line(
        [
          p(0, -0.116, 0.107),
          p(0, -0.116, 0.306),
          p(0, 0.116, 0.306),
          p(0, 0.116, 0.107),
        ],
        black,
        0.017,
      ),
    ],
    position,
  );
}

export function placedS36(
  yaw = 0,
  chassis = false,
  phase = 0,
  finish: S36Finish = 'green',
  m: S36Motion = {},
  unit?: S36Unit,
) {
  const paint = s36Paint(finish),
    bogies = m.bogies ?? {};
  const origin = transform(p(unit ? s36Offset(unit) : 0), p(), yaw);
  const parts: Part[] = [
    {
      id: 's36',
      origin,
      yaw,
      shapes: [],
      anchors: s36Anchors(phase, chassis, bogies),
    },
    ...gear(phase, paint, bogies, unit),
  ];
  if (!chassis) appendBody(parts, paint, m, unit);
  return servicePose(placeAssembly({ id: 's36', parts }, {}), m);
}
function appendBody(
  parts: Part[],
  paint: S36Paint,
  m: S36Motion,
  unit?: S36Unit,
) {
  if (unit !== 'tender')
    parts.push(
      ...body(paint),
      sandLid(paint.body, m.sand),
      ...[-1, 0, 1].map((k) => lamp(1, k, paint.body)),
    );
  if (unit !== 'engine')
    parts.push(
      tender(paint.body),
      bunker(m.fill),
      ...sides.flatMap((s) => waterLid(s, paint.body, m.water)),
      ...sides.flatMap((s) => [fittings(s, paint), lamp(-1, s, paint.body)]),
    );
}
export const s36Plates = [
  ['K.BAY.STS.B.', -6.42, 1.487, 2.16, 1.65, 0.192],
  ['3673', 5.195, 0.92, 2.895, 0.462, 0.153],
  ['S 3/6', -1.215, 1.514, 2.39, 0.446, 0.14],
  ['3673', -1.215, 1.514, 2.18, 0.39, 0.135],
  ['J.A.MAFFEI', 8.04, 1.535, 1.38, 0.48, 0.082],
] as const;
function plateStyle(text: string) {
  return {
    text,
    fill: colors.lettering,
    anchor: [0.5, 0.5] as [number, number],
    slots: /^\d+$/.test(text) ? text.length : undefined,
  };
}
type Plate = readonly [string, number, number, number, number, number];
export function signs(
  obj: Container,
  angle: number,
  side: boolean,
  unit?: S36Unit,
  plates: readonly Plate[] = s36Plates,
  geometry: Pick<typeof S36, 'joint' | 'engineCenter' | 'tenderCenter'> = S36,
) {
  const offset = unit
    ? geometry[unit === 'engine' ? 'engineCenter' : 'tenderCenter']
    : 0;
  const labels = createLegends(obj, side);
  for (const s of sides)
    for (const [text, x, y, z, w, h] of plates) {
      if (unit && x < geometry.joint !== (unit === 'tender')) continue;
      labels.add(
        plateStyle(text),
        wallSpec(
          p(x - offset, s * y, z),
          angle,
          s,
          w / layoutText(text).width / 32,
          h / 32,
        ),
      );
    }
  labels.mount();
}

function ladder(s: number) {
  return [
    ...[0.96, 1.38].map((k) =>
      tube(p(-10.13, s * k, 0.44), p(-10.13, s * k, 3.1), 0.027, black),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        p(-10.13, 0.94 * s, 0.46 + i * 0.34),
        p(-10.13, 1.4 * s, 0.46 + i * 0.34),
        0.024,
        black,
      ),
    ),
    box(-10.26, 1.16 * s - 0.26, 0.41, 0.29, 0.52, 0.057, black),
    ...[1.32, 2.79].map((h) =>
      tube(p(-10.13, 1.37 * s, h), p(-9.92, 1.37 * s, h), 0.025, black),
    ),
  ];
}
