import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  serviceSpans,
  SHED_STAND_LENGTH,
} from '../../src/simulation/service-spans';
import { sample } from '../../src/simulation/geometry';
import { insideEngineShed } from '../../src/rendering/depot-sites';
import { pullOutZones } from '../../src/simulation/pull-out-zones';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { TRACK_AREA_COLORS } from '../../src/rendering/track-area-colors';

it('marks only the two stands inside the engine shed for service', () => {
  const { network } = createWorld();
  const spans = serviceSpans(network);
  expect(spans.map((s) => s.edgeId)).toEqual(['shed', 'shedTwo']);
  for (const span of spans) {
    const length = network.edges[span.edgeId].geometry.length;
    expect(span.high).toBe(length);
    expect(span.high - span.low).toBe(SHED_STAND_LENGTH);
    for (let d = span.low; d <= span.high; d += 0.5)
      expect(
        insideEngineShed(sample(network.edges[span.edgeId].geometry, d)),
      ).toBe(true);
  }
  for (const site of [...waterCraneSites(network), ...coalCraneSites(network)])
    expect(
      spans.some(
        (s) =>
          s.edgeId === site.edgeId &&
          site.distance >= s.low &&
          site.distance <= s.high,
      ),
    ).toBe(false);
});

it('keeps connection, operation and service areas apart in colour', () => {
  expect(new Set(Object.values(TRACK_AREA_COLORS)).size).toBe(3);
  expect(pullOutZones(createWorld().network)).toHaveLength(2);
});
