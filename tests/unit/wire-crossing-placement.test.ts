import { describe, expect, it } from 'vitest';
import { fitWireDrop } from '../../src/rendering/wire-crossing-placement';
import { wireBankSites } from '../../src/rendering/wire-bank-placement';
import { point } from '../../src/rendering/modular/assembly';

describe('Lage der Drahtzugausstattung', () => {
  it('findet bei gegeneinander versetzten Schwellen getrennte freie Querungen', () => {
    const tracks = [
      [point(-8, 0), point(8, 0)],
      [point(-8, -5), point(8, -5)],
    ];
    const sleepers = [0, -5].flatMap((y, row) =>
      Array.from({ length: 21 }, (_, i) => ({
        point: point((i - 10) * 0.65 + row * 0.325, y),
        yaw: 0,
        half: 0.12,
        low: -1.3,
        high: 1.3,
      })),
    );
    const route = fitWireDrop(point(0, 3), point(0, -8), tracks, sleepers);
    const crossingX = [0, -5].map((y) => {
      const end = route.find(
        (p, i) =>
          i > 0 &&
          Math.abs(p.x - route[i - 1].x) < 1e-8 &&
          Math.min(p.y, route[i - 1].y) <= y &&
          Math.max(p.y, route[i - 1].y) >= y,
      )!;
      const clearance = Math.min(
        ...sleepers
          .filter((s) => s.point.y === y)
          .map((s) => Math.abs(end.x - s.point.x)),
      );
      expect(clearance).toBeGreaterThan(0.25);
      return end.x;
    });
    expect(Math.abs(crossingX[0] - crossingX[1])).toBeGreaterThan(0.2);
    expect(route[0]).toEqual(point(0, 3));
    expect(route.at(-1)).toEqual(point(0, -8));
  });

  it('ordnet Spannwerke in gemeinsamen Reihen an und rückt bei Gleisnähe die ganze Reihe ab', () => {
    const sites = wireBankSites(point(), 5, [-1, -1, 1], [[point(-12, 8.8)]]);
    expect(sites[0].x).toBe(sites[1].x);
    expect(sites[1].y - sites[0].y).toBeCloseTo(1.4);
    expect(sites[2].x).toBe(12);
    expect(sites[0].y).toBe(sites[2].y);
    expect(sites[0].y - 8.8).toBeGreaterThanOrEqual(2.5);
  });
});
