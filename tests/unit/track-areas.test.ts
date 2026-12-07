import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { serviceSpans } from '../../src/simulation/service-spans';
import { pullOutZones } from '../../src/simulation/pull-out-zones';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { TRACK_AREA_COLORS } from '../../src/rendering/track-area-colors';

it('covers water crane, coaling and workshop with one merged service area', () => {
  const { network } = createWorld();
  const spans = serviceSpans(network);
  const length = network.edges.shed.geometry.length;
  const inside = (d: number) =>
    spans.some((s) => s.edgeId === 'shed' && d >= s.low && d <= s.high);
  for (const site of [...waterCraneSites(network), ...coalCraneSites(network)])
    expect(inside(site.distance)).toBe(true);
  expect(inside(length - 1)).toBe(true);
  expect(spans).toHaveLength(1);
});

it('keeps connection, operation and service areas apart in colour', () => {
  expect(new Set(Object.values(TRACK_AREA_COLORS)).size).toBe(3);
  expect(pullOutZones(createWorld().network)).toHaveLength(2);
});
