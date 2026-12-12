import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { roadDucts, wireRoadCover } from '../../src/rendering/wire-road-ducts';
import { wireBundleParts } from '../../src/rendering/wire-bundle-parts';
import { roadCrossingSite } from '../../src/rendering/road-crossing-site';
import { describe, expect, it } from 'vitest';
import { planRouteCrossings } from '../../src/rendering/wire-crossings';
import { wireBankSites } from '../../src/rendering/wire-bank-placement';
import { point } from '../../src/rendering/modular/assembly';
import { createWorld } from '../../src/simulation/world';
import {
  trackWireSamples,
  wireRuns,
} from '../../src/rendering/wire-route-model';
import { wireBundles } from '../../src/rendering/wire-bundles';
import { wireLineIntersection } from '../../src/rendering/wire-route-segments';
import type { SleeperFootprint } from '../../src/rendering/wire-sleeper-clearance';

const slant = Math.atan(1 / 9);
const slanted = (offset: number) => [
  point(-20, offset + 20 * Math.tan(slant)),
  point(20, offset - 20 * Math.tan(slant)),
];
const sleepersOf = (offset: number): SleeperFootprint[] =>
  Array.from({ length: 61 }, (_, i) => {
    const d = (i - 30) * 0.65;
    return {
      point: point(d * Math.cos(slant), offset - d * Math.sin(slant)),
      yaw: -slant,
      half: 0.13,
      low: -1.3,
      high: 1.3,
    };
  });

describe('Drahtzugunterführungen', () => {
  it('führt die Drahtzüge von Fo unter der ganzen Straße hindurch und hält die Rampen frei', () => {
    const n = createWorld().network;
    const site = roadCrossingSite(n)!;
    const runs = wireRuns(n);
    const road = wireRoadCover(n);
    const bundles = roadDucts(wireBundles(runs, trackWireSamples(n)), road);
    const crossing = bundles.filter(
      (b) =>
        b.a.x <= site.x && b.b.x >= site.x && Math.abs(b.a.y - site.y) < 10,
    );
    expect(
      n.interlockings.find((box) => box.id === 'Fo')!.point.x,
    ).toBeLessThan(site.x - site.width / 2);
    expect(crossing.flatMap((b) => b.members.map((r) => r.id))).toEqual(
      expect.arrayContaining(['W13', 'W18', 'N']),
    );
    for (const b of crossing) {
      expect(b.a.x).toBeLessThan(site.x - site.width / 2);
      expect(b.b.x).toBeGreaterThan(site.x + site.width / 2);
      expect(b.kind).toBe('duct');
      expect(wireBundleParts(b, 0)).toEqual([]);
      for (const end of [b.a, b.b])
        expect(
          bundles.some(
            (other) =>
              !other.buried &&
              other.kind === 'duct' &&
              (Math.hypot(other.b.x - end.x, other.b.y - end.y) < 1e-6 ||
                Math.hypot(other.a.x - end.x, other.a.y - end.y) < 1e-6),
          ),
        ).toBe(true);
    }
    for (const run of runs) if (run.bank) expect(road(run.bank)).toBe(false);
  });

  it('quert ein schräges Gleis rechtwinklig zwischen zwei Schwellen', () => {
    const tracks = [slanted(0)],
      [route] = planRouteCrossings(
        [[point(0.3, 6), point(0.3, -6)]],
        tracks,
        sleepersOf(0),
        () => false,
      );
    expect(route[0]).toEqual(point(0.3, 6));
    expect(route.at(-1)).toEqual(point(0.3, -6));
    const crossing = route.findIndex((p, i) => {
      const q = route[i + 1];
      return q && wireLineIntersection(p, q, tracks[0][0], tracks[0][1]);
    });
    const a = route[crossing],
      b = route[crossing + 1],
      hit = wireLineIntersection(a, b, tracks[0][0], tracks[0][1])!;
    expect(hit.sine).toBeGreaterThan(0.9999);
    const middle = point(a.x + (b.x - a.x) * hit.t, a.y + (b.y - a.y) * hit.t);
    const station = middle.x * Math.cos(slant) - middle.y * Math.sin(slant);
    const gap = Math.abs(((station / 0.65) % 1) - 0.5) * 0.65;
    expect(gap).toBeLessThan(0.1);
  });

  it('führt nahe Querungen verschiedener Leitungen in eine gemeinsame Unterführung', () => {
    const tracks = [slanted(0)];
    const routes = planRouteCrossings(
      [
        [point(0, 6), point(0, -6)],
        [point(1.6, 6), point(1.6, -6)],
      ],
      tracks,
      sleepersOf(0),
      () => false,
    );
    const lines = routes.map((r) => {
      const i = r.findIndex((p, k) => {
        const q = r[k + 1];
        return q && wireLineIntersection(p, q, tracks[0][0], tracks[0][1]);
      });
      return [r[i], r[i + 1]];
    });
    const offset = ([a, b]: (typeof lines)[number]) =>
      ((b.x - a.x) * a.y - (b.y - a.y) * a.x) /
      Math.hypot(b.x - a.x, b.y - a.y);
    expect(offset(lines[0])).toBeCloseTo(offset(lines[1]), 6);
  });

  it('legt im Netz jede Unterführung rechtwinklig und keine zwei verschiedenen dichter als 3 m', () => {
    const n = createWorld().network,
      tracks = trackWireSamples(n),
      ducts = wireBundles(wireRuns(n), tracks).filter((b) => b.kind === 'duct');
    const seen = new Map<number, { along: number; line: string }[]>();
    for (const b of ducts)
      tracks.forEach((t, index) => {
        let walked = 0;
        for (let i = 1; i < t.length; i++) {
          const length = Math.hypot(t[i].x - t[i - 1].x, t[i].y - t[i - 1].y),
            hit = wireLineIntersection(b.a, b.b, t[i - 1], t[i]);
          if (hit) {
            expect(hit.sine).toBeGreaterThan(0.99);
            const line = `${b.yaw.toFixed(3)}:${(-b.a.x * Math.sin(b.yaw) + b.a.y * Math.cos(b.yaw)).toFixed(2)}`;
            seen.set(index, [
              ...(seen.get(index) ?? []),
              { along: walked + length * hit.u, line },
            ]);
          }
          walked += length;
        }
      });
    for (const list of seen.values()) {
      list.sort((a, b) => a.along - b.along);
      for (let i = 1; i < list.length; i++)
        if (list[i].line !== list[i - 1].line)
          expect(list[i].along - list[i - 1].along).toBeGreaterThan(3);
    }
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

it('uses no Falkenried road ducts on the isolated test track', () => {
  const covers = wireRoadCover(testgleisState().network);
  expect(covers({ x: 1150, y: 350 })).toBe(false);
});
