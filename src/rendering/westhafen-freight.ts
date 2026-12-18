import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { CRATE_SIZES, freightCrate } from './luggage-crate';
import { gangParts } from './unload-gang-model';

const wood = 0x856044;
const iron = 0x393e3a;
function group(id: string, shapes: Part['shapes']): Part[] {
  return [{ id: 'westhafen:' + id, origin: point(), shapes }];
}

export function porters(goods: 'fish' | 'crates'): Part[] {
  return gangParts('brakeman', goods, false).map((p, i) => ({
    id: 'westhafen:worker:' + i,
    origin: point(p.position.x, p.position.y - 3, p.position.z),
    yaw: p.angle,
    shapes: p.shapes,
  }));
}

function barrel(x: number, y: number) {
  const at = (z: number) => point(x, y, z);
  return [
    tube(at(0), at(0.94), 0.34, wood, 'platformWeatheredWood'),
    tube(at(0.19), at(0.75), 0.37, 0x966d49, 'timber'),
    ...[0.14, 0.73].map((z) =>
      tube(at(z), at(z + 0.07), 0.378, iron, 'platformIron'),
    ),
  ];
}

export function cooperage() {
  return group(
    'casks',
    [
      [0, 0],
      [0.83, 0],
      [1.68, 0.12],
      [0.4, 0.74],
      [1.24, 0.82],
    ].flatMap(([x, y]) => barrel(x, y)),
  );
}

export function timberStack() {
  return group('boards', [
    ...[-1.7, 1.7].map((x) =>
      box(x, -0.83, 0, 0.2, 1.66, 0.18, wood, 'timber'),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      box(
        -2.8 + 0.07 * (i % 3),
        -0.76,
        0.18 + i * 0.17,
        5.6,
        1.52,
        0.157,
        i % 2 ? 0xa57e51 : 0xbb976a,
        'sawmillBoard',
      ),
    ),
    ...[-1.72, 1.68].map((x) =>
      box(x, -0.771, 0.17, 0.067, 1.542, 1.04, iron, 'platformIron'),
    ),
  ]);
}

function wheel(x: number, y: number) {
  const hub = point(x, y, 0.44);
  const rim = (i: number) =>
    point(
      x + 0.414 * Math.cos((i * Math.PI) / 6),
      y,
      0.44 + 0.414 * Math.sin((i * Math.PI) / 6),
    );
  return Array.from({ length: 12 }, (_, i) => [
    tube(rim(i), rim(i + 1), 0.034, iron, 'platformIron'),
    ...(i % 2 ? [] : [tube(hub, rim(i), 0.027, wood, 'timber')]),
  ]).flat();
}

export function dray() {
  return group('dray', [
    box(-1.38, -0.64, 0.59, 2.76, 1.28, 0.14, wood, 'platformWeatheredWood'),
    ...axles(),
    ...[-1, 1].flatMap((s) => [
      box(
        -1.38,
        s * 0.61 - 0.04,
        0.73,
        2.76,
        0.08,
        0.31,
        wood,
        'platformWeatheredWood',
      ),
      box(1.3, s * 0.47 - 0.045, 0.59, 2.5, 0.09, 0.1, wood, 'timber'),
    ]),
    ...freightCrate(-1.18, -0.38, 0.73, CRATE_SIZES.large),
    ...freightCrate(0.14, -0.32, 0.73, CRATE_SIZES.medium),
  ]);
}

function axles() {
  return [-0.93, 0.93].flatMap((x) => [
    tube(
      point(x, -0.88, 0.44),
      point(x, 0.88, 0.44),
      0.08,
      iron,
      'platformIron',
    ),
    ...[-0.78, 0.78].flatMap((y) => wheel(x, y)),
    box(x - 0.08, -0.57, 0.43, 0.16, 1.14, 0.16, wood, 'timber'),
  ]);
}
