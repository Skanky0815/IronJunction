import { expect, it } from 'vitest';
import { INDUSTRY_AREAS } from '../../src/rendering/industry-areas';
import { sample } from '../../src/simulation/geometry';
import { createWorld } from '../../src/simulation/world';

const { network } = createWorld();
type Rect = { x: number; y: number; w: number; h: number };

function gap(rect: Rect, p: { x: number; y: number }) {
  const dx = Math.max(rect.x - p.x, 0, p.x - (rect.x + rect.w));
  const dy = Math.max(rect.y - p.y, 0, p.y - (rect.y + rect.h));
  return Math.hypot(dx, dy);
}

function trackPoints(edgeIds = Object.keys(network.edges), from = 0) {
  return edgeIds.flatMap((id) => {
    const g = network.edges[id].geometry;
    const points = [];
    for (let d = from < 0 ? g.length + from : from; d <= g.length; d += 2)
      points.push(sample(g, d));
    return points;
  });
}

const buildings: [string, Rect][] = [
  ...INDUSTRY_AREAS.map(
    (a) =>
      [
        a.id === 'saw' ? 'sawmill' : 'quarry',
        { x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w, h: a.h },
      ] as [string, Rect],
  ),
  ...network.interlockings.map(
    (box) =>
      [box.id, { x: box.point.x - 6, y: box.point.y - 4, w: 12, h: 8 }] as [
        string,
        Rect,
      ],
  ),
];

it('stellt jede Werkhalle an die Ladezone ihres Anschlussgleises', () => {
  for (const area of INDUSTRY_AREAS) {
    const rect = {
      x: area.x - area.w / 2,
      y: area.y - area.h / 2,
      w: area.w,
      h: area.h,
    };
    const zone = trackPoints([area.id], -120);
    expect(Math.min(...zone.map((p) => gap(rect, p))), area.id).toBeLessThan(
      20,
    );
  }
});

it('stellt kein Gebäude und kein Stellwerk auf ein Gleis', () => {
  const points = trackPoints();
  for (const [id, rect] of buildings)
    expect(Math.min(...points.map((p) => gap(rect, p))), id).toBeGreaterThan(2);
});
