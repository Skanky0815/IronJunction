import { brakemanPose } from './personnel-poses';
import { point as p, type PlacedPart, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { placedPersonnel } from './personnel-model';

const green = 0x445751;
const trim = 0x65736b;
const iron = 0x333632;
const sides = [-1, 1];
const craneTop = 6.85;

export function freightPart(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart {
  return { id: 'heavy:' + id, position, origin: p(), angle, shapes };
}

function bent(x: number, y: number, d: number) {
  const h = craneTop;
  return [
    box(x - 0.37, y - 0.36, -0.09, 0.74, 0.72, 0.36, 0x948b78, 'stone'),
    box(x - 0.21, y - 0.21, 0.27, 0.42, 0.42, 0.13, iron),
    box(x - 0.13, y - 0.13, 0.4, 0.26, 0.26, h - 0.4, green, 'iron'),
    box(x - 0.24, y - 0.21, h - 0.12, 0.48, 0.42, 0.12, trim),
    tube(p(x, y, h - 1.6), p(x - d * 1.35, y, h), 0.09, green),
  ];
}

function runway(span: number, y: number) {
  return [
    ...sides.flatMap((d) => bent(span * d, y, d)),
    box(
      -span - 0.32,
      y - 0.16,
      craneTop,
      2 * span + 0.64,
      0.32,
      0.34,
      green,
      'iron',
    ),
    box(
      -span - 0.32,
      y - 0.055,
      craneTop + 0.34,
      2 * span + 0.64,
      0.11,
      0.08,
      iron,
    ),
  ];
}

function signaller(span: number, t: number) {
  const pose = brakemanPose();
  const wave = Math.sin(t * Math.PI * 6);
  const raise = Math.sin(t * Math.PI);
  pose.hands[1] = p(0.25, 0.43 + 0.12 * wave, 1.12 + 0.68 * raise);
  pose.elbows[1] = p(0.1, 0.39, 1.02 + 0.35 * raise);
  return placedPersonnel('brakeman', p(span - 0.9, 6.12), -2.15, pose).map(
    (q) => ({ ...q, id: 'signal:' + q.id }),
  );
}

export function gantry(span: number, phase?: number) {
  return [
    freightPart('portal', p(), [...runway(span, -2.32), ...runway(span, 6.85)]),
    ...(phase === undefined ? [] : signaller(span, phase)),
    ...placedPersonnel('brakeman', p(-span + 0.88, 6.18), -0.58),
  ];
}

function trolley() {
  return [
    box(-0.49, -0.41, 0.63, 0.98, 0.82, 0.16, iron),
    tube(p(-0.34, 0, 0.91), p(0.34, 0, 0.91), 0.22, trim),
    ...sides.flatMap((s) => [
      box(0.29 * s - 0.06, -0.32, 0.78, 0.12, 0.64, 0.34, green),
      tube(p(0.3 * s, 0, 0.91), p(0.41 * s, 0, 0.91), 0.095, iron),
    ]),
  ];
}

export function bridge(x: number, y: number, hook: number) {
  const z = craneTop;
  const frame = sides.flatMap((d) => [
    box(d * 0.33 - 0.09, -2.72, z + 0.42, 0.18, 9.97, 0.21, green, 'iron'),
    box(-0.53, 2.265 + d * 4.585 - 0.16, z + 0.42, 1.06, 0.32, 0.23, trim),
  ]);
  const wires = sides.map((d) =>
    tube(p(d * 0.14, y, z + 0.8), p(d * 0.14, y, hook), 0.022, iron),
  );
  return [
    freightPart('bridge', p(x), [...frame, ...wires]),
    freightPart('trolley', p(x, y, z), trolley()),
  ];
}

export function yoke(
  at: Vec3,
  reach: number,
  height: number,
  attached: boolean,
) {
  return freightPart('yoke', at, [
    box(
      -reach - 0.09,
      -0.09,
      -0.08,
      2 * reach + 0.18,
      0.18,
      0.16,
      trim,
      'iron',
    ),
    tube(p(0, -0.15, 0.095), p(0, 0.15, 0.095), 0.18, iron),
    ...sides.flatMap((d) => sling(d * reach, height, attached)),
  ]);
}

function sling(x: number, h: number, attached: boolean) {
  const z = attached ? -h : -0.21;
  return [
    box(x - 0.08, -1.17, -0.1, 0.16, 2.34, 0.14, green),
    ...sides.map((s) =>
      tube(p(x, 1.13 * s, -0.06), p(x, 1.13 * s, z), 0.027, iron),
    ),
    ...(attached ? [tube(p(x, -1.13, z), p(x, 1.13, z), 0.031, iron)] : []),
  ];
}
