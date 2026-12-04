import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  quarryPlacement,
  containsQuarry,
} from '../../src/rendering/quarry-placement';
import { pickSelection } from '../../src/rendering/world-view-pick';
import { sample } from '../../src/simulation/geometry';

it('leaves room before and after the loading outlet and separates the siding', () => {
  const { network } = createWorld();
  const site = quarryPlacement(network);
  const end = sample(
    network.edges.mine.geometry,
    network.edges.mine.geometry.length,
  );
  const sidingEnd = sample(
    network.edges.mineSiding.geometry,
    network.edges.mineSiding.geometry.length,
  );
  expect(site.x - network.nodes.mineJunction.point.x).toBeCloseTo(90, 5);
  expect(end.x - site.x).toBeCloseTo(100, 5);
  expect(sidingEnd.y - end.y).toBeCloseTo(10, 5);
  expect(network.stopMarkers.map((marker) => marker.id)).toEqual(
    expect.arrayContaining(['Sh-mine', 'Sh-mineSiding']),
  );
});

it('uses the placed plant for shared click and hover picking without swallowing the siding', () => {
  const s = createWorld();
  const site = quarryPlacement(s.network);
  for (const local of [
    { x: -17, y: -12 },
    { x: 0, y: 0 },
  ]) {
    const p = { x: site.x + local.x, y: site.y + local.y };
    expect(containsQuarry(s.network, p)).toBe(true);
    expect(pickSelection(s, p, 16)).toEqual({ kind: 'industry', id: 'mine' });
  }
  const siding = { x: site.x + 30, y: site.y + 10 };
  expect(containsQuarry(s.network, siding)).toBe(false);
  expect(pickSelection(s, siding, 16)).toBeNull();
});
