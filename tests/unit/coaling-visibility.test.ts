import { describe, expect, it } from 'vitest';
import {
  coalingBounds,
  coalingOnScreen,
} from '../../src/rendering/coaling-visibility';
import { coalBunkerParts } from '../../src/rendering/coal-bunker-model';
import { coalTimeline } from '../../src/rendering/coal-bunker-state';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  point,
  project,
  transform,
} from '../../src/rendering/modular/assembly';
import { groundPlan } from '../../src/rendering/ground-plan';

const ground = { x: 100, y: 200 };
const viewport = { clientWidth: 800, clientHeight: 600 };

describe('coaling visibility bounds', () => {
  it('contains the complete moving installation and ground fringe at every rotation', () => {
    const cells = groundPlan([
      { x: -8.3, y: -6.8, w: 7.6, h: 6.2 },
      { x: -0.9, y: -5.1, w: 3.8, h: 1.8 },
      { x: -0.7, y: -0.7, w: 1.4, h: 1.4 },
    ]);
    for (const rotation of [0, Math.PI / 2, Math.PI, -Math.PI / 3]) {
      const bounds = coalingBounds(ground, rotation);
      const inside = (p: { x: number; y: number }) =>
        p.x + ground.x >= bounds.left &&
        p.x + ground.x <= bounds.right &&
        p.y + ground.y >= bounds.top &&
        p.y + ground.y <= bounds.bottom;
      for (const cell of cells)
        for (const dx of [0, 1])
          for (const dy of [0, 1])
            expect(
              inside(
                transform(point(cell.x + dx, cell.y + dy), point(), rotation),
              ),
            ).toBe(true);
      for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
        for (const time of [null, 8, 17, 20, 23, 28]) {
          const target = point(
            4.2 * Math.cos(angle),
            4.2 * Math.sin(angle),
            3.7,
          );
          const parts = coalBunkerParts(coalTimeline(time, target, 1), 1).map(
            (part) => ({
              ...part,
              position: transform(part.position, point(), rotation),
              angle: part.angle + rotation,
            }),
          );
          expect(
            assemblyFaces(parts).every((face) =>
              face.points.every((p) => inside(project(p))),
            ),
          ).toBe(true);
        }
    }
  });

  it('retains touching bounds at every viewport edge and zoom level', () => {
    for (const angle of [0, Math.PI])
      for (const scale of [0.2, 2.9, 3, 32]) {
        const bounds = coalingBounds(ground, angle);
        const views = [
          { tx: -bounds.right * scale, ty: -ground.y * scale },
          {
            tx: viewport.clientWidth - bounds.left * scale,
            ty: -ground.y * scale,
          },
          { tx: -ground.x * scale, ty: -bounds.bottom * scale },
          {
            tx: -ground.x * scale,
            ty: viewport.clientHeight - bounds.top * scale,
          },
        ];
        for (const view of views)
          expect(coalingOnScreen(bounds, { ...view, scale }, viewport)).toBe(
            true,
          );
        expect(
          coalingOnScreen(
            bounds,
            { ...views[0], tx: views[0].tx - 1, scale },
            viewport,
          ),
        ).toBe(false);
        expect(
          coalingOnScreen(
            bounds,
            { ...views[1], tx: views[1].tx + 1, scale },
            viewport,
          ),
        ).toBe(false);
        expect(
          coalingOnScreen(
            bounds,
            { ...views[2], ty: views[2].ty - 1, scale },
            viewport,
          ),
        ).toBe(false);
        expect(
          coalingOnScreen(
            bounds,
            { ...views[3], ty: views[3].ty + 1, scale },
            viewport,
          ),
        ).toBe(false);
      }
  });
});
