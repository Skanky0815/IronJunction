import { describe, it, expect, vi } from 'vitest';
import { groundPlan } from '../../src/rendering/ground-plan';
import {
  createGroundBase,
  coalGround,
} from '../../src/rendering/ground-fringe';

describe('modular metric ground bases', () => {
  it('surrounds one solid meter with four outward edges and four corners', () => {
    const plan = groundPlan([{ x: 0, y: 0, w: 1, h: 1 }]);
    expect(plan).toHaveLength(9);
    expect(plan.find((c) => c.x === 0 && c.y === 0)?.mask).toBe(0);
    expect(plan.find((c) => c.x === 0 && c.y === -1)?.mask).toBe(4);
    expect(plan.find((c) => c.x === 1 && c.y === 1)?.mask).toBe(16);
    expect(new Set(plan.map((c) => `${c.x},${c.y}`)).size).toBe(9);
  });
  it('merges overlapping buildings without internal fringes and closes concave L corners', () => {
    const plan = groundPlan([
      { x: 0, y: 0, w: 4, h: 2 },
      { x: 0, y: 0, w: 2, h: 4 },
    ]);
    expect(plan.filter((c) => c.mask === 0)).toHaveLength(12);
    expect(plan.find((c) => c.x === 2 && c.y === 2)?.mask).toBe(185);
    expect(plan.find((c) => c.x === 1 && c.y === 1)?.mask).toBe(0);
    expect(new Set(plan.map((c) => `${c.x},${c.y}`)).size).toBe(plan.length);
  });
  it('keeps negative coordinates and whole-meter translations consistent', () => {
    const rect = { x: -1.7, y: -2.2, w: 2.1, h: 1.9 };
    const origin = groundPlan([rect]);
    const moved = groundPlan([{ ...rect, x: rect.x + 10, y: rect.y - 8 }]);
    expect(moved.map((c) => ({ ...c, x: c.x - 10, y: c.y + 8 }))).toEqual(
      origin,
    );
    expect(groundPlan([{ x: 0, y: 0, w: 0, h: 1 }])).toEqual([]);
  });
  it('batches a large solid yard into rows and preserves rotated fallback bounds', () => {
    const ground = createGroundBase([{ x: 0, y: 0, w: 85, h: 49 }], 'building');
    expect(ground.children.length).toBeLessThan(350);
    expect(ground.children[0].position.x).toBe(0);
    const bounds = ground.getLocalBounds();
    expect(bounds.width).toBeGreaterThan(85);
    expect(bounds.width).toBeLessThanOrEqual(87);
    ground.destroy({ children: true, context: true });
    const coal = coalGround(Math.PI);
    expect(coal.rotation).toBe(Math.PI);
    coal.destroy({ children: true, context: true });
  });
});

it('ships power-of-two WebP atlases with alpha and opaque repeatable 64px centers', async () => {
  const { readFileSync } = await vi.importActual<{
    readFileSync: (path: string) => Uint8Array;
  }>('node:fs');
  const text = new TextDecoder();
  for (const kind of ['building', 'coal', 'water'])
    for (const part of ['atlas', 'center']) {
      const bytes = readFileSync(
        `src/rendering/assets/ground/${kind}-${part}.webp`,
      );
      expect(text.decode(bytes.slice(8, 12))).toBe('WEBP');
      const extended = text.decode(bytes.slice(12, 16)) === 'VP8X';
      const view = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
      );
      const width = extended
        ? (view.getUint32(24, true) & 0xffffff) + 1
        : view.getUint16(26, true) & 0x3fff;
      const height = extended
        ? (view.getUint32(27, true) & 0xffffff) + 1
        : view.getUint16(28, true) & 0x3fff;
      expect(width).toBe(part === 'atlas' ? 1024 : 64);
      expect(height).toBe(part === 'atlas' ? 2048 : 64);
      expect(extended && !!(bytes[20] & 16)).toBe(part === 'atlas');
    }
});
