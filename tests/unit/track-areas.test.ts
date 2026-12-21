import { workshopGoal } from '../../src/simulation/workshop-goal';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  serviceSpans,
  SHED_STAND_LENGTH,
} from '../../src/simulation/service-spans';
import { sample } from '../../src/simulation/geometry';
import {
  insideEngineShed,
  engineShedSite,
} from '../../src/rendering/depot-sites';
import { pullOutZones } from '../../src/simulation/pull-out-zones';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import {
  coalCraneSites,
  coalDeliveryZone,
} from '../../src/simulation/coal-sites';
import { TRACK_AREA_COLORS } from '../../src/rendering/track-area-colors';

it('marks two indoor stands and the separate southern smokebox track', () => {
  const { network } = createWorld();
  const spans = serviceSpans(network);
  expect(spans.map((s) => s.edgeId)).toEqual(['shed', 'shedTwo', 'smokebox']);
  for (const span of spans) {
    const length = network.edges[span.edgeId].geometry.length;
    const outdoor = span.edgeId === 'smokebox';
    expect(span.high).toBe(length);
    expect(span.high - span.low).toBe(SHED_STAND_LENGTH);
    for (let d = span.low; d <= span.high; d += 0.5)
      expect(
        insideEngineShed(
          sample(network.edges[span.edgeId].geometry, d),
          engineShedSite(network)!,
        ),
      ).toBe(!outdoor);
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

it('keeps connection, operation, station and service areas apart in colour', () => {
  expect(new Set(Object.values(TRACK_AREA_COLORS)).size).toBe(4);
  expect(pullOutZones(createWorld().network)).toHaveLength(2);
});

it('places coaling nearer the shed than the water crane and keeps deliveries clear of W21', () => {
  const { network } = createWorld();
  const crane = coalCraneSites(network)[0];
  const water = waterCraneSites(network).find((site) => site.id === 'depot')!;
  expect(crane.distance - water.distance).toBeCloseTo(14);
  const zone = coalDeliveryZone(network);
  const turnout = network.turnouts.find((t) => t.switchId === 'W21')!;
  expect(zone.low).toBeGreaterThan(turnout.clearance.coal);
});

it('stops at the maintenance marker near the open end of track 4', () => {
  const { network } = createWorld();
  const edgeId = 'smokebox';
  const distance = network.edges[edgeId].geometry.length - 2;
  expect(
    network.stopMarkers.filter((m) => m.position.edgeId === edgeId),
  ).toMatchObject([
    { kind: 'stop', board: false, position: { distance, direction: 1 } },
  ]);
  expect(workshopGoal(network, edgeId)).toEqual({ edgeId, distance });
});
