import { describe, expect, it } from 'vitest';
import {
  CLEARING_NEAR,
  clearingFade,
  clearingTarget,
} from '../../src/rendering/vegetation-clearing';
import { MAX_SCALE } from '../../src/rendering/camera-bounds';
import type { ClearingAxes } from '../../src/rendering/vegetation-clearing';

const crown = { x: -2, y: -8, width: 4, height: 8 };
const screen = { width: 1000, height: 1000 };
const north = { sin: 0, cos: 1, height: 1 };
const south = { sin: 0, cos: -1, height: 1 };
const view = (axes: ClearingAxes) => ({
  axes,
  screen,
  project: (p: { x: number; y: number }) => ({ x: p.x * 10, y: p.y * 10 }),
});
const target = clearingTarget({ x: 500, y: 500 }, CLEARING_NEAR.to, screen);
const fade = (x: number, y: number, axes: ClearingAxes = north) =>
  clearingFade({ x, y, scale: 1 }, crown, target, view(axes));

describe('Bäume vor dem Arbeitsbereich', () => {
  it('legt den Bereich mit gleichem Rand links und rechts um das Ziel', () => {
    expect(target.left).toBeCloseTo(screen.width - target.right);
    expect(target.top).toBeCloseTo(240);
    expect(target.bottom).toBeCloseTo(780);
  });

  it('blendet Bäume aus, deren Krone in den Bereich ragt', () => {
    expect(fade(50, 50)).toBe(1);
    expect(fade(50, 86)).toBe(1);
  });

  it('lässt Bäume über, unter und neben dem Bereich stehen', () => {
    expect(fade(50, 15)).toBe(0);
    expect(fade(50, 95)).toBe(0);
    expect(fade(99, 50)).toBe(0);
    expect(fade(1, 50)).toBe(0);
  });

  it('bewertet die Krone nach dem Drehen neu', () => {
    expect(fade(50, 86, south)).toBe(0);
    expect(fade(50, 72, south)).toBe(1);
  });

  it('blendet an der Grenze weich über statt zu springen', () => {
    const fades = [0, 10, 20, 30, 40].map((gap) =>
      fade((target.right + 20 + gap) / 10, 50),
    );
    expect(fades[0]).toBe(1);
    expect(fades.at(-1)).toBe(0);
    expect(fades.some((f) => f > 0 && f < 1)).toBe(true);
    fades.slice(1).forEach((f, i) => expect(f).toBeLessThanOrEqual(fades[i]));
  });

  it('lässt den Baumbestand in der Übersicht unverändert', () => {
    const overview = clearingTarget(
      { x: 500, y: 500 },
      CLEARING_NEAR.from,
      screen,
    );
    expect(overview.strength).toBe(0);
    expect(
      clearingFade({ x: 50, y: 50, scale: 1 }, crown, overview, view(north)),
    ).toBe(0);
  });

  it('räumt beim stärksten Zoom das ganze Kartenbild frei', () => {
    const near = clearingTarget({ x: 500, y: 700 }, MAX_SCALE, screen);
    expect(near).toMatchObject({ left: 0, top: 0, right: 1000, bottom: 1000 });
  });
});
