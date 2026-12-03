import { it, expect, describe } from 'vitest';
import {
  BOARD_SPECS,
  boardParts,
  boardAssembly,
  boardOutline,
  boardFrontVisible,
} from '../../src/rendering/static-board-model';
import type { BoardKind } from '../../src/rendering/static-board-model';
import { assemblyAnchor, project } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { createStaticBoard } from '../../src/rendering/static-board-drawing';
import { boardLetters } from '../../src/rendering/static-board-lettering';
for (const kind of Object.keys(BOARD_SPECS) as BoardKind[])
  describe(kind, () => {
    it('keeps the ground anchor fixed and the plate metric in both directions', () => {
      const source = boardAssembly(kind);
      expect(new Set(source.parts.map((p) => p.id)).size).toBe(
        source.parts.length,
      );
      for (const angle of [
        0,
        Math.PI / 8,
        Math.PI / 2,
        Math.PI,
        Math.PI * 1.7,
      ]) {
        const parts = boardParts(kind, angle),
          center = assemblyAnchor(parts, 'plate', 'center')!;
        expect(assemblyAnchor(parts, 'footing', 'ground')).toEqual({
          x: 0,
          y: 0,
          z: 0,
        });
        expect(center.z).toBe(
          BOARD_SPECS[kind].top - BOARD_SPECS[kind].height / 2,
        );
        expect(Math.hypot(center.x, center.y)).toBeCloseTo(0.035);
        const faces = assemblyFaces(parts);
        expect(
          faces.every((f) =>
            [
              f.depth,
              f.light,
              ...f.points.flatMap((p) => [p.x, p.y, p.z]),
            ].every(Number.isFinite),
          ),
        ).toBe(true);
      }
    });
    it('shows lettering only toward the front and preserves the upright projected mast', () => {
      expect(boardFrontVisible(0)).toBe(true);
      expect(boardFrontVisible(Math.PI)).toBe(false);
      expect(boardFrontVisible(Math.PI / 2)).toBe(false);
      const h = BOARD_SPECS[kind].top * 0.55;
      for (const angle of [0, Math.PI / 2, Math.PI]) {
        const drawing = createStaticBoard(kind, angle),
          bounds = drawing.getLocalBounds();
        expect(bounds.minY).toBeLessThan(-h + 0.15);
        expect(bounds.maxY).toBeLessThan(0.3);
        const ink = drawing.children[1];
        expect(ink.getLocalBounds().width).toBeGreaterThanOrEqual(0);
        drawing.destroy({ children: true, context: true });
      }
    });
  });
it('keeps the rounded shunting silhouette and lettering within the plate', () => {
  const s = BOARD_SPECS.shuntLimit,
    outline = boardOutline('shuntLimit');
  expect(outline.length).toBeGreaterThan(10);
  expect(Math.max(...outline.map((p) => p.z))).toBe(s.top);
  expect(
    Math.max(...outline.map((p) => p.x)) - Math.min(...outline.map((p) => p.x)),
  ).toBe(s.width);
  const glyphs = boardLetters(
    'RANGIERFAHRTEN',
    0.3,
    0.045,
    s.top - s.height + 0.055,
  );
  expect(
    glyphs
      .flat()
      .every(
        (p) =>
          Math.abs(p.x) < s.width / 2 && p.z >= s.top - s.height && p.z < s.top,
      ),
  ).toBe(true);
  expect(project({ x: 0, y: 0, z: 2.5 })).toEqual({ x: 0, y: -1.375 });
});

it('keeps projected lettering readable after the entire opposite-direction artwork is mirrored', () => {
  const original = boardLetters('RANGIERFAHRTEN', 0.3, 0.045, 2);
  const mirrored = boardLetters('RANGIERFAHRTEN', 0.3, 0.045, 2, true);
  expect(
    mirrored.map((polygon) => polygon.map((p) => ({ ...p, x: -p.x }))),
  ).toEqual(original);
});
