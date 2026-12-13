import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { sample } from '../../src/simulation/geometry';
import { smokeboxSpan } from '../../src/simulation/service-spans';
import { slagPitSite, pitTerrain } from '../../src/rendering/slag-pit-site';
import { PIT_LENGTH, slagPitGoal } from '../../src/simulation/slag-pit';
import { slagPitPart } from '../../src/rendering/slag-pit-model';
import { point, transform } from '../../src/rendering/modular/assembly';

it('aligns the pit with track 4 beyond W21 and under the parked T 3', () => {
  const { network, vehicles } = createWorld();
  const pit = slagPitSite(network)!;
  const edge = network.edges[pit.edgeId];
  const turnout = network.turnouts.find((t) => t.switchId === 'W21')!;
  expect(pit.low).toBeGreaterThan(turnout.clearance[pit.edgeId]);
  expect(smokeboxSpan(network)!.low - pit.high).toBeCloseTo(4);
  const length = vehicles['lok-01'].length;
  const center = slagPitGoal(network, length, 1)!.distance - length / 2;
  expect(slagPitGoal(network, length, -1)!.distance + length / 2).toBeCloseTo(
    center,
  );
  expect(center).toBeGreaterThan(pit.low);
  expect(center).toBeLessThan(pit.high);
  for (const sign of [-1, 1]) {
    const end = transform(
      point((sign * PIT_LENGTH) / 2),
      point(pit.x, pit.y),
      pit.angle,
    );
    const rail = sample(edge.geometry, sign < 0 ? pit.low : pit.high);
    expect(end.x).toBeCloseTo(rail.x);
    expect(end.y).toBeCloseTo(rail.y);
  }
});

it('recesses the yard under the pit and leaves the adjacent yard intact', () => {
  const { network } = createWorld();
  const pit = slagPitSite(network)!;
  const height = pitTerrain(network, () => 0.33);
  expect(height(pit)).toBeLessThan(0);
  expect(height(transform(point(0, 2), point(pit.x, pit.y), pit.angle))).toBe(
    0.33,
  );
  expect(slagPitPart().anchors!.bottom.z).toBeLessThan(-1);
});
