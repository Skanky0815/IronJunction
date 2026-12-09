import { describe, expect, it } from 'vitest';
import type { Part } from '../../src/rendering/modular/assembly';
import { point } from '../../src/rendering/modular/assembly';
import type { LoadBed } from '../../src/rendering/cargo-bed';
import { bulkCargo, stackedLogs } from '../../src/rendering/cargo-loads';
import type { FlatDeck } from '../../src/rendering/cargo-deck';
import { deckBoards, deckLogs } from '../../src/rendering/cargo-deck';
import { LOG_BARK } from '../../src/rendering/round-log';

const part = (id: string, shapes: Part['shapes']): Part => ({
  id: `test:${id}`,
  origin: point(),
  shapes,
});

const LONG_BED: LoadBed = {
  halfLength: 4.6,
  halfWidth: 1.25,
  floor: 1.2,
  heapBase: 2.05,
  clamp: { x: 4.6, y: 1.25 },
};

function points(parts: Part[]) {
  return parts.flatMap((p) =>
    p.shapes.flatMap((s) =>
      s.kind === 'surface'
        ? s.points
        : s.kind === 'box'
          ? [
              s.from,
              point(
                s.from.x + s.size.x,
                s.from.y + s.size.y,
                s.from.z + s.size.z,
              ),
            ]
          : s.kind === 'tube'
            ? [s.from, s.to]
            : [],
    ),
  );
}

describe('Ladung nach Ladungsart', () => {
  it('füllt einen neuen offenen Wagen nur aus der Angabe seiner Ladefläche', () => {
    for (const load of ['coal', 'gravel'] as const) {
      const cargo = bulkCargo(LONG_BED, load, 1, part);
      expect(cargo.map((p) => p.id)).toEqual([`test:cargo:${load}`]);
      for (const p of points(cargo)) {
        expect(Math.abs(p.x)).toBeLessThanOrEqual(LONG_BED.halfLength + 1e-9);
        expect(Math.abs(p.y)).toBeLessThanOrEqual(LONG_BED.halfWidth + 1e-9);
        expect(p.z).toBeGreaterThanOrEqual(LONG_BED.floor - 1e-9);
      }
    }
  });

  it('senkt Schüttgut mit dem Füllstand auf den Boden ab', () => {
    const empty = points(bulkCargo(LONG_BED, 'coal', 0, part));
    expect(Math.max(...empty.map((p) => p.z))).toBeCloseTo(LONG_BED.floor, 9);
    expect(stackedLogs(LONG_BED, 0, part)[0].shapes).toHaveLength(0);
    expect(
      stackedLogs(LONG_BED, 1, part)[0].shapes.filter(
        (s) => s.kind === 'tube' && s.color === LOG_BARK,
      ),
    ).toHaveLength(11);
  });

  it('legt Holz auf einen Flachwagen innerhalb seiner Ladefläche', () => {
    const deck: FlatDeck = {
      halfLength: 5,
      halfWidth: 1.2,
      floor: 1.3,
      supports: [0],
    };
    for (const cargo of [deckLogs(deck, part), deckBoards(deck, part)])
      for (const p of points([cargo])) {
        expect(Math.abs(p.x)).toBeLessThanOrEqual(deck.halfLength + 1e-9);
        expect(p.z).toBeGreaterThan(deck.floor);
      }
  });
});
