import { offsetSample } from '../simulation/geometry';
import { groundLevel, heightAt } from '../simulation/track-height';
import { point } from './modular/assembly';
import type { Part, Surface } from './modular/assembly';
import { surface } from './platform-primitives';
import type { GroundLevel, Network, Point, TrackEdge } from '../shared/types';
import { archFace, wallArch } from './viaduct-arches';
import { indexSamples, near } from './viaduct-arches';
import type { Sample, SampleIndex } from './viaduct-arches';

const GRASS = 0xbccc9c;
const DECK = 0x8e7c68;
const BRICK = 0x9a5a44;
const STEP = 2;
const HALF = 4;
const GAP = 5;
const ARCH = 9;

const wallFace = (a: Point, b: Point, low: number, high: number): Surface =>
  surface(
    [
      point(a.x, a.y, low),
      point(b.x, b.y, low),
      point(b.x, b.y, high),
      point(a.x, a.y, high),
    ],
    BRICK,
    'brick',
  );

const samplesOf = (e: TrackEdge): Sample[] =>
  Array.from({ length: Math.ceil(e.geometry.length / STEP) + 1 }, (_, i) => {
    const d = Math.min(i * STEP, e.geometry.length);
    return { ...offsetSample(e.geometry, d, 0), h: heightAt(e.geometry, d) };
  });

function inner(n: Network, a: Point, b: Point) {
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    nx = (-(b.y - a.y) / l) * 0.5,
    ny = ((b.x - a.x) / l) * 0.5;
  return (
    groundLevel(n, { x: m.x + nx, y: m.y + ny }) ===
    groundLevel(n, { x: m.x - nx, y: m.y - ny })
  );
}

const floor = (level: GroundLevel): Surface =>
  surface(
    level.outline.map((p) => point(p.x, p.y, level.height)),
    level.height > 0 ? DECK : GRASS,
  );

function outlineSteps(level: GroundLevel) {
  const o = level.outline;
  return o.flatMap((a, i) => {
    const b = o[(i + 1) % o.length],
      count = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / STEP));
    const at = (k: number) => ({
      x: a.x + ((b.x - a.x) * k) / count,
      y: a.y + ((b.y - a.y) * k) / count,
    });
    return Array.from({ length: count }, (_, k) => [at(k), at(k + 1)]);
  });
}

function boundary(n: Network, level: GroundLevel, tracks: SampleIndex) {
  return outlineSteps(level)
    .filter(
      ([p, q]) =>
        !inner(n, p, q) &&
        !near(tracks, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, GAP),
    )
    .map(([p, q]) => wallFace(p, q, 0, level.height));
}

function deckArches(n: Network, level: GroundLevel, tracks: SampleIndex) {
  if (level.height < 4.5) return [];
  const o = level.outline;
  return o.flatMap((a, i) => {
    const b = o[(i + 1) % o.length],
      length = Math.hypot(b.x - a.x, b.y - a.y),
      count = Math.floor(length / ARCH);
    return Array.from({ length: count }, (_, k) => {
      const t0 = (k * ARCH + 1.5) / length,
        t1 = ((k + 1) * ARCH - 1.5) / length,
        p = { x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 },
        q = { x: a.x + (b.x - a.x) * t1, y: a.y + (b.y - a.y) * t1 };
      const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      if (inner(n, p, q) || near(tracks, mid, ARCH)) return [];
      return [
        wallArch(p, q, level.height, -0.03),
        wallArch(p, q, level.height, 0.03),
      ];
    }).flat();
  });
}

function openSides(tracks: SampleIndex, e: TrackEdge, d: number, h: number) {
  return [1, -1].filter(
    (side) =>
      !near(
        tracks,
        offsetSample(e.geometry, d, side * HALF * 2),
        HALF,
        (q) => Math.abs(q.h - h) < 1,
      ),
  );
}

function elevated(n: Network, e: TrackEdge, d: number) {
  const h = heightAt(e.geometry, d);
  return h > 0.3 && groundLevel(n, offsetSample(e.geometry, d, 0)) === 0;
}

function deck(e: TrackEdge, d: number): Surface {
  const g = e.geometry,
    next = Math.min(d + STEP, g.length),
    at = (dist: number, side: number) => offsetSample(g, dist, side * HALF);
  const corner = (dist: number, side: number) => {
    const p = at(dist, side);
    return point(p.x, p.y, heightAt(g, dist));
  };
  return surface(
    [corner(d, -1), corner(next, -1), corner(next, 1), corner(d, 1)],
    DECK,
  );
}

function slice(n: Network, tracks: SampleIndex, e: TrackEdge, d: number) {
  if (!elevated(n, e, d)) return [];
  const g = e.geometry,
    h = heightAt(g, d),
    next = Math.min(d + STEP, g.length);
  const under = near(tracks, offsetSample(g, d, 0), GAP, (q) => q.h < h - 3);
  const walls = under
    ? []
    : openSides(tracks, e, d, h).map((side) =>
        wallFace(
          offsetSample(g, d, side * HALF),
          offsetSample(g, next, side * HALF),
          0,
          (h + heightAt(g, next)) / 2,
        ),
      );
  return [deck(e, d), ...walls];
}

function arches(n: Network, tracks: SampleIndex, e: TrackEdge): Surface[] {
  const count = Math.floor(e.geometry.length / ARCH);
  return Array.from({ length: count }, (_, i) => (i + 0.5) * ARCH).flatMap(
    (d) => {
      const h = heightAt(e.geometry, d);
      if (h < 4.5 || !elevated(n, e, d)) return [];
      if (
        near(tracks, offsetSample(e.geometry, d, 0), ARCH, (q) => q.h < h - 3)
      )
        return [];
      return openSides(tracks, e, d, h).map((side) =>
        archFace(e.geometry, d, side * (HALF + 0.03), h),
      );
    },
  );
}

function viaduct(n: Network, tracks: SampleIndex) {
  return Object.values(n.edges).flatMap((e) =>
    Array.from({ length: Math.ceil(e.geometry.length / STEP) }, (_, i) =>
      slice(n, tracks, e, i * STEP),
    ).flat(),
  );
}

const part = (id: string, shapes: Surface[]): Part => ({
  id: `ground-level:${id}`,
  origin: point(),
  anchors: {},
  shapes,
});

export function groundLevelParts(n: Network): Part[] {
  const levels = n.levels ?? [],
    edges = Object.values(n.edges);
  if (!levels.length && !edges.some((e) => e.geometry.profile)) return [];
  const tracks = indexSamples(edges.flatMap(samplesOf));
  return [
    part('floor', levels.map(floor)),
    part(
      'walls',
      levels.flatMap((level) => boundary(n, level, tracks)),
    ),
    part('viaduct', viaduct(n, tracks)),
    part('arches', [
      ...edges.flatMap((e) => arches(n, tracks, e)),
      ...levels.flatMap((level) => deckArches(n, level, tracks)),
    ]),
  ];
}
