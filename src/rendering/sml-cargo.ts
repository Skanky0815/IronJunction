import { industrial, industrialParts } from './industrial-load';
import { tube } from './platform-primitives';
import type { FlatDeck } from './cargo-deck';
import { deckBoards, deckLogs, deckSupports } from './cargo-deck';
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

export const SML_DECK: FlatDeck = {
  halfLength: 4.4,
  halfWidth: 1.16,
  floor: 1.4,
  supports: [-3.6, 0, 3.6],
};

export function smlCargo(load: SmlLoad) {
  if (load === 'empty') return [];
  if (industrial(load)) return industrialParts(SML_DECK, load, smlPart);
  const low = load.endsWith('-low');
  const logs = load.startsWith('logs');
  return [
    deckSupports(SML_DECK, smlPart),
    logs
      ? deckLogs(SML_DECK, smlPart, low ? 1 : 3)
      : deckBoards(SML_DECK, smlPart, low ? 2 : 5),
    ...(!low ? [lashings(load)] : []),
  ];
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
