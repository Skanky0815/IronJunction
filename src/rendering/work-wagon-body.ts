import { bulkCargo } from './cargo-loads';
import { boardRow } from './cargo-boards';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { floor, part, shortHinge, sides, wagonFloor } from './short-wagon-body';
import { grabLoop } from './goods-wagon-steps';
import type { WorkSpec } from './work-wagon-spec';

const iron = 0x343632,
  red = 0x823c2e,
  h = 0.38;
function panel(x: number, y: number, z: number, width: number, s: number) {
  const at = (u: number, v: number) => point(x + u, y + s * 0.036, z + v);
  return [
    box(x, y - 0.035, z, width, 0.07, h, 0xa0533f, 'wagonWood'),
    surface(
      [at(0, 0.18), at(width, 0.18), at(width, 0.19), at(0, 0.19)],
      0x502f27,
    ),
    box(x, y - 0.042, z + h - 0.032, width, 0.084, 0.032, red),
  ];
}
function side(s: number, d: number, half: number) {
  return part('side:' + s + ':' + d, [
    ...panel(d < 0 ? -half : 0.76, s * 1.43, floor, half - 0.76, s),
    ...[0.81, 1.7, half - 0.04].map((u) =>
      box(d * u - 0.04, s * 1.49 - 0.025, 1.1, 0.08, 0.05, 0.58, red),
    ),
    box(
      d * (half - 0.29) - 0.2,
      s * 1.473 - 0.012,
      1.34,
      0.4,
      0.024,
      0.28,
      iron,
    ),
  ]);
}

function gate(s: number, d: number, open: number) {
  const shapes = [
    ...panel(d > 0 ? -0.75 : 0, -s * 0.065, 0, 0.75, s),
    box(-d * 0.71 - 0.034, -s * 0.01 - 0.022, 0, 0.068, 0.044, h, red),
    ...[0.06, 0.26].flatMap((z) => [
      box(d > 0 ? -0.24 : 0, -s * 0.01 - 0.02, z, 0.24, 0.04, 0.04, red),
      tube(point(0, 0, z - 0.03), point(0, 0, z + 0.075), 0.026, iron),
    ]),
    box(-d * 0.64 - 0.11, s * 0.03 - 0.02, 0.17, 0.22, 0.04, 0.04, iron),
  ];
  return { ...part('door:' + s + ':' + d, shapes), ...shortHinge(s, d, open) };
}

function endBoard(d: number, half: number) {
  return part('head:' + d, [
    box(
      d * (half + 0.035) - 0.035,
      -1.465,
      floor,
      0.07,
      2.93,
      h,
      0xa0533f,
      'wagonWood',
    ),
    box(d * (half + 0.035) - 0.045, -1.47, 1.648, 0.09, 2.94, 0.032, red),
    ...[-1.42, -0.52, 0.52, 1.42].map((y) =>
      box(d * (half + 0.095) - 0.025, y - 0.04, 1.17, 0.05, 0.08, 0.51, red),
    ),
  ]);
}

function sleepers(fill: number, half: number) {
  const n = Math.floor((2 * half) / 0.27);
  return Array.from({ length: Math.ceil(fill * n * 2) }, (_, i) =>
    box(
      -n * 0.135 + (i % n) * 0.27,
      -1.3,
      floor + Math.floor(i / n) * 0.16,
      0.225,
      2.6,
      0.16,
      0x584433,
      'sawmillBeam',
    ),
  );
}

function materials(fill: number, half: number) {
  return Array.from({ length: Math.ceil(fill * 12) }, (_, i) => {
    const y = ((i % 6) - 2.5) * 0.41,
      z = floor + Math.floor(i / 6) * 0.16;
    return [
      box(-half, y - 0.08, z, 2 * half, 0.16, 0.035, iron),
      box(-half, y - 0.018, z + 0.035, 2 * half, 0.036, 0.09, 0x604739),
      box(-half, y - 0.04, z + 0.125, 2 * half, 0.08, 0.035, 0x70685c),
    ];
  }).flat();
}

function timber(half: number) {
  return part(
    'cargo:boards',
    Array.from({ length: 5 }, (_, i) => {
      const z = floor + i * 0.21;
      return [
        ...boardRow(2 * half - 0.1, 2.56, 6, z, 0.16),
        ...(i === 4
          ? []
          : sides.map((d) =>
              box(
                d * 1.6 - 0.045,
                -1.29,
                z + 0.16,
                0.09,
                2.58,
                0.05,
                0xc9a873,
                'cargoWood',
              ),
            )),
      ];
    }).flat(),
  );
}

function load(spec: WorkSpec, cargo: string | undefined, fill: number) {
  const { half } = spec;
  if (!fill) return [];
  if (cargo === 'Schwellen')
    return [part('cargo:sleepers', sleepers(fill, half))];
  if (cargo === 'Bahnmaterial')
    return [part('cargo:rails', materials(fill, half - 0.12))];
  if (cargo === 'Schnittholz' && spec.stand === 'platform')
    return [timber(half)];
  if (cargo !== 'Schotter') return [];
  return bulkCargo(
    {
      halfLength: half - 0.05,
      halfWidth: 1.35,
      floor,
      heapBase: 1.645,
      clamp: { x: half - 0.16, y: 1.24 },
    },
    'gravel',
    fill,
    part,
  );
}

function grip(d: number, half: number) {
  const shapes = grabLoop(d, d, { x: -0.02, y: 1.31, bottom: 1.34 });
  return part(
    'grip:' + d,
    shapes.map((t) => ({
      ...t,
      from: { ...t.from, z: Math.min(t.from.z, 1.61) },
      to: { ...t.to, z: Math.min(t.to.z, 1.61) },
    })),
    point(d * (half + 0.09)),
  );
}

export function workBody(
  spec: WorkSpec,
  cargo: string | undefined,
  fill: number,
  open: number,
) {
  const { half, braked } = spec;
  if (spec.number === '4920')
    return [
      wagonFloor(half - 0.04),
      grip(-1, half),
      ...sides.map((s) => museumBoards(s, half)),
      ...load(spec, cargo, fill),
    ];
  return [
    wagonFloor(half),
    ...sides.flatMap((s) => [
      endBoard(s, half),
      ...(s > 0 && braked ? [] : [grip(s, half)]),
      part('sill:' + s, [
        box(-half, s * 1.43 - 0.035, 1.22, half * 2, 0.07, 0.08, red),
      ]),
      ...sides.flatMap((d) => [
        side(s, d, half),
        gate(s, d, s > 0 && !fill ? open : 0),
      ]),
    ]),
    ...load(spec, cargo, fill),
  ];
}

function museumBoards(s: number, r: number) {
  const y = s * 1.43;
  const hang = (x: number) =>
    tube(point(x, y, 1.3), point(x, y, 0.76), 0.023, iron);
  const boards = [floor - 0.08, floor + 0.15].flatMap((z) => [
    box(-r, y - 0.035, z, r * 2, 0.07, 0.23, red, 'wagonWood'),
    box(s * (r - 0.04) - 0.035, -1.4, z, 0.07, 2.8, 0.23, red, 'wagonWood'),
  ]);
  const straps = Array.from({ length: 6 }, (_, i) =>
    box(
      (r - 0.06) * (i * 0.4 - 1) - 0.034,
      y + s * 0.05 - 0.02,
      1.18,
      0.068,
      0.04,
      0.55,
      iron,
    ),
  );
  return part('side:' + s, [
    ...boards,
    ...straps,
    hang(-0.26),
    hang(0.26),
    box(-0.32, y - 0.12, 0.737, 0.64, 0.24, 0.046, iron),
  ]);
}
