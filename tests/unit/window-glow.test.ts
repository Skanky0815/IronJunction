import { describe, expect, it } from 'vitest';
import { glows } from '../../src/rendering/gpu/gpu-faces';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import type { Face } from '../../src/rendering/modular/mesh';
import type { PlacedPart, Vec3 } from '../../src/rendering/modular/assembly';
import { placedSignalBoxParts } from '../../src/rendering/signal-box-model';
import { placedBlockPostParts } from '../../src/rendering/block-post-model';
import { placedSawmillParts } from '../../src/rendering/sawmill-model';
import { placedQuarryParts } from '../../src/rendering/quarry-model';

const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const sub = (a: Vec3, b: Vec3) => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});
const centre = (f: Face) => {
  const s = f.points.reduce((a, p) => ({
    x: a.x + p.x,
    y: a.y + p.y,
    z: a.z + p.z,
  }));
  const n = f.points.length;
  return { x: s.x / n, y: s.y / n, z: s.z / n };
};

function axes(n: Vec3) {
  const up = Math.abs(n.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
  const u = {
    x: up.y * n.z - up.z * n.y,
    y: up.z * n.x - up.x * n.z,
    z: up.x * n.y - up.y * n.x,
  };
  return [u, up];
}

function overlap(glass: Face, other: Face) {
  const [u, v] = axes(glass.normal);
  const range = (f: Face, a: Vec3) => {
    const values = f.points.map((p) => dot(p, a));
    return [Math.min(...values), Math.max(...values)];
  };
  const shared = (a: Vec3) => {
    const [g0, g1] = range(glass, a),
      [o0, o1] = range(other, a);
    return [Math.max(0, Math.min(g1, o1) - Math.max(g0, o0)), g1 - g0];
  };
  const [su, gu] = shared(u),
    [sv, gv] = shared(v);
  return (su * sv) / (gu * gv);
}

function coversGlass(glass: Face, other: Face) {
  if (glows(other) || dot(glass.normal, other.normal) < 0.99) return false;
  const ahead = dot(sub(other.points[0], glass.points[0]), glass.normal);
  return ahead > 0.001 && ahead <= 0.03 && overlap(glass, other) > 0.2;
}

function midpoint(faces: Face[]) {
  const points = faces.flatMap((f) => f.points),
    mid = (k: 'x' | 'y') => {
      const values = points.map((p) => p[k]);
      return (Math.min(...values) + Math.max(...values)) / 2;
    };
  return { x: mid('x'), y: mid('y'), z: 0 };
}

function darkCovers(parts: PlacedPart[]) {
  const faces = assemblyFaces(parts),
    middle = midpoint(faces),
    glass = faces.filter(
      (f) => glows(f) && dot(f.normal, sub(centre(f), middle)) > 0,
    );
  expect(glass.length).toBeGreaterThan(0);
  return glass.filter((g) => faces.some((f) => coversGlass(g, f)));
}

const buildings: [string, PlacedPart[]][] = [
  ['Stellwerk groß', placedSignalBoxParts('standard', 0.7)],
  ['Stellwerk kompakt', placedSignalBoxParts('compact', 0.7)],
  ['Blockstelle', placedBlockPostParts(0.7)],
  ['Blockstelle steil', placedBlockPostParts(0.7, true)],
];

describe('window glow', () => {
  it.each(buildings)('%s has no dark face in front of lit glass', (_, p) => {
    expect(darkCovers(p)).toHaveLength(0);
  });

  it('flags a dark pane cover like the former reflection', () => {
    const parts = placedSignalBoxParts('compact', 0.7);
    const covered = parts.map((part) => ({
      ...part,
      shapes: part.shapes.map((s) =>
        s.kind === 'surface' && s.glowAt ? { ...s, material: undefined } : s,
      ),
    }));
    expect(darkCovers(covered).length).toBeGreaterThan(0);
  });

  it('lets window reflections follow the lit decision of their pane', () => {
    const faces = [
      ...assemblyFaces(placedSawmillParts('complete', 0.4)),
      ...assemblyFaces(placedQuarryParts('complete', 0.4)),
    ].filter(glows);
    const tied = faces.filter((f) => f.glowAt);
    expect(tied.length).toBeGreaterThan(0);
    for (const face of tied) {
      const pane = faces.find(
        (f) =>
          !f.glowAt &&
          Math.hypot(...Object.values(sub(centre(f), face.glowAt!))) < 1e-9,
      );
      expect(pane?.material).toBe(face.material);
    }
  });
});
