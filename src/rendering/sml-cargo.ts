import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { smlPart } from './sml-spec';
import type { SmlLoad } from './sml-spec';

const LOG_LASHING = [
  [-1.3, 1.12],
  [-1.08, 1.63],
  [-0.86, 2.01],
  [-0.65, 2.51],
  [-0.43, 2.61],
  [0.43, 2.61],
  [0.65, 2.51],
  [0.86, 2.01],
  [1.08, 1.63],
  [1.3, 1.12],
];
const BOARD_LASHING = [
  [-1.3, 1.12],
  [-1.1, 2.07],
  [1.1, 2.07],
  [1.3, 1.12],
];

export function smlCargo(load: SmlLoad) {
  if (load === 'empty') return [];
  const supports = smlPart(
    'cargo-supports',
    [-3.6, 0, 3.6].map((x) =>
      box(x - 0.08, -1.16, 1.3, 0.16, 2.32, 0.1, 0x70634c, 'timber'),
    ),
  );
  return [supports, load === 'logs' ? logs() : boards(), lashings(load)];
}
function lashings(load: SmlLoad) {
  const section = load === 'logs' ? LOG_LASHING : BOARD_LASHING;
  return smlPart(
    'cargo:lashings',
    [-3.13, 3.13].flatMap((x) =>
      section
        .slice(1)
        .map(([y, z], i) =>
          tube(
            point(x, section[i][0], section[i][1]),
            point(x, y, z),
            0.014,
            0x4c5145,
          ),
        ),
    ),
  );
}
function logs() {
  return smlPart(
    'cargo:logs',
    [0, 1, 2].flatMap((layer) =>
      Array.from({ length: 5 - layer }, (_, i) =>
        tube(
          point(-4.4, (i - (4 - layer) / 2) * 0.43, 1.63 + layer * 0.38),
          point(
            4.4 - (i % 2) * 0.15,
            (i - (4 - layer) / 2) * 0.43,
            1.63 + layer * 0.38,
          ),
          0.22,
          0x75614a,
          'timber',
        ),
      ),
    ),
  );
}
function boards() {
  return smlPart(
    'cargo:boards',
    [0, 1, 2, 3, 4].flatMap((layer) =>
      Array.from({ length: 7 }, (_, i) =>
        box(
          -4.3,
          -1.09 + i * 0.31,
          1.42 + layer * 0.13,
          8.6,
          0.296,
          0.12,
          0xa39372,
          'sawmillBoard',
        ),
      ),
    ),
  );
}
