import { logRadius, roundLog } from './round-log';
import { box } from './platform-primitives';
import type { PartOf } from './cargo-bed';

export type FlatDeck = {
  halfLength: number;
  halfWidth: number;
  floor: number;
  supports: number[];
};

export function deckSupports(deck: FlatDeck, part: PartOf) {
  return part(
    'cargo-supports',
    deck.supports.map((x) =>
      box(
        x - 0.08,
        -deck.halfWidth,
        deck.floor - 0.1,
        0.16,
        2 * deck.halfWidth,
        0.1,
        0x70634c,
        'timber',
      ),
    ),
  );
}

export function deckLogs(deck: FlatDeck, part: PartOf) {
  return part(
    'cargo:logs',
    [0, 1, 2].flatMap((layer) =>
      Array.from({ length: 5 - layer }, (_, i) => {
        const y = (i - (4 - layer) / 2) * 0.43,
          z = deck.floor + 0.23 + layer * 0.38;
        return roundLog(
          -deck.halfLength + 0.02,
          deck.halfLength - 0.02 - (i % 2) * 0.15,
          y,
          z,
          logRadius(0.22, i + layer),
        );
      }).flat(),
    ),
  );
}

export function deckBoards(deck: FlatDeck, part: PartOf) {
  const end = deck.halfLength - 0.1;
  return part(
    'cargo:boards',
    [0, 1, 2, 3, 4].flatMap((layer) =>
      Array.from({ length: 7 }, (_, i) =>
        box(
          -end,
          -(deck.halfWidth - 0.07) + i * 0.31,
          deck.floor + 0.02 + layer * 0.13,
          2 * end,
          0.296,
          0.12,
          0xa39372,
          'sawmillBoard',
        ),
      ),
    ),
  );
}
