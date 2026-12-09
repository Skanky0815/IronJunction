import { describe, expect, it } from 'vitest';
import {
  CLEARING_NEAR,
  clearingFade,
  clearingTarget,
} from '../../src/rendering/vegetation-clearing';
import { MAX_SCALE } from '../../src/rendering/camera-bounds';
import type { ClearingAxes } from '../../src/rendering/vegetation-clearing';
import {
  beginMask,
  finishMask,
  maskSegment,
} from '../../src/rendering/clearing-mask';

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

function track(from: number, to: number, y: number) {
  beginMask();
  maskSegment({ x: from, y }, { x: to, y }, target, screen);
  finishMask();
}

describe('Bäume vor dem Arbeitsbereich', () => {
  it('legt den Bereich mit gleichem Rand links und rechts um das Ziel', () => {
    expect(target.left).toBeCloseTo(screen.width - target.right);
    expect(target.top).toBeCloseTo(240);
    expect(target.bottom).toBeCloseTo(780);
  });

  it('blendet Bäume aus, deren Krone ein Gleis im Bereich verdeckt', () => {
    track(0, 1000, 500);
    expect(fade(50, 52)).toBe(1);
    expect(fade(50, 56)).toBe(1);
  });

  it('lässt Bäume stehen, die im Bereich nichts verdecken', () => {
    track(0, 1000, 500);
    expect(fade(50, 70)).toBe(0);
    expect(fade(50, 36)).toBe(0);
    track(0, 300, 500);
    expect(fade(60, 52)).toBe(0);
    expect(fade(25, 52)).toBe(1);
  });

  it('lässt Bäume über, unter und neben dem Bereich stehen', () => {
    track(0, 1000, 500);
    expect(fade(50, 15)).toBe(0);
    expect(fade(50, 95)).toBe(0);
    expect(fade(99, 50)).toBe(0);
    expect(fade(1, 50)).toBe(0);
  });

  it('bewertet die Krone nach dem Drehen neu', () => {
    track(0, 1000, 500);
    expect(fade(50, 56, south)).toBe(0);
    expect(fade(50, 46, south)).toBe(1);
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
