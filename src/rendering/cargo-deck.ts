import { boardRow } from './cargo-boards';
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

export function deckLogs(deck: FlatDeck, part: PartOf, layers = 3) {
  return part(
    'cargo:logs',
    Array.from({ length: layers }, (_, i) => i).flatMap((layer) =>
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

export function deckBoards(deck: FlatDeck, part: PartOf, layers = 5) {
  const width = Math.min(2.16, 2 * deck.halfWidth - 0.04);
  return part(
    'cargo:boards',
    Array.from({ length: layers }, (_, layer) =>
      boardRow(
        2 * deck.halfLength - 0.2,
        width,
        7,
        deck.floor + 0.002 + layer * 0.13,
        0.13,
      ),
    ).flat(),
  );
}
