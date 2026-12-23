import { expect, it } from 'vitest';
import { strokeGeometry } from '../../src/rendering/gpu/map-strokes';
import {
  point,
  setViewAngle,
  viewAngle,
  viewElevation,
} from '../../src/rendering/modular/assembly';
import { startStation } from '../../src/simulation/district';
import {
  wireRuns,
  trackWireSamples,
} from '../../src/rendering/wire-route-model';
import { wireRouteSpans } from '../../src/rendering/wire-route-segments';
import { underpassHeight } from '../../src/rendering/wire-underpass';
import { bedHeight } from '../../src/rendering/tracks/track3d/track3d-bed-height';

it('keeps independent strips separate, retains height and mitres a right angle', () => {
  const geometry = strokeGeometry([
    [point(0, 0, 1), point(1, 0, 2), point(1, 1, 3)],
    [],
    [point(3, 3), point(4, 4)],
  ]);
  expect(Array.from(geometry.indexBuffer.data)).toEqual([
    0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 6, 7, 8, 8, 7, 9,
  ]);
  expect(Array.from(geometry.getBuffer('aPosition').data.slice(6, 12))).toEqual(
    [1, 0, 2, 1, 0, 2],
  );
  expect(Array.from(geometry.getBuffer('aOffset').data.slice(4, 8))).toEqual([
    -1, 1, -1, 1,
  ]);
});

it('carries W61 along the lower line under both Westhafen bridge tracks', () => {
  const n = startStation('westhafen').network;
  const run = wireRuns(n).find((r) => r.id === 'W61')!;
  const i = run.underpass!;
  expect(i).toBeGreaterThan(0);
  const a = run.points[i],
    b = run.points[i + 1];
  const spans = wireRouteSpans(run, trackWireSamples(n));
  for (const y of [3.5, 8]) {
    const p = { x: a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y };
    expect(underpassHeight(n, p)).toBeCloseTo(0);
    expect(bedHeight(n, p)).toBeGreaterThan(5);
    expect(spans.some((s) => s.kind === 'open' && s.a.y < y && s.b.y > y)).toBe(
      true,
    );
    expect(underpassHeight(n, { x: p.x + 8, y })).toBeUndefined();
  }
});

it('keeps the W61 route on the same side of the lower track at different initial camera angles', () => {
  const n = startStation('westhafen', false).network;
  const angle = viewAngle(),
    elevation = viewElevation();
  const route = () => wireRuns(n).find((r) => r.id === 'W61')!;
  try {
    setViewAngle(0);
    const first = route();
    setViewAngle(Math.PI / 4, Math.PI / 3);
    expect(route()).toEqual(first);
    expect(viewAngle()).toBe(Math.PI / 4);
    expect(viewElevation()).toBe(Math.PI / 3);
  } finally {
    setViewAngle(angle, elevation);
  }
});
