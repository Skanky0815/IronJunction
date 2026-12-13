import { stationHaltReached } from '../../src/simulation/transfer-entry';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { switchOccupants } from '../../src/simulation/signalling-conflicts';
import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { offstageAt, portalById } from '../../src/simulation/portals';
import {
  stationArrival,
  stationOf,
} from '../../src/simulation/station-arrival';
import { stationLimits } from '../../src/simulation/station-limits';
import { switchLockReason } from '../../src/simulation/signalling';
import { consistLength, locate, occupancy } from '../../src/simulation/track';

function arrival(side: string, count: number) {
  const s = loadingWorld();
  s.interlockingMode = 'automatic';
  const c = s.consists[0];
  for (let i = 0; i < count; i++) {
    const id = 'test-' + i;
    s.vehicles[id] = { ...s.vehicles['wagen-01'], id, orderId: null, load: 0 };
    c.vehicleIds.push(id);
  }
  Object.assign(
    c,
    offstageAt(portalById(s.network, side), consistLength(s, c)),
  );
  delete c.offstage;
  c.movementMode = 'train';
  c.train = { category: 'Üb', number: 44002 };
  const station = stationOf(s.network);
  return { s, c, station };
}

for (const side of ['west', 'east']) {
  it.each([1, 16])(
    'räumt bei der Einfahrt aus ' +
      side +
      ' mit %i Wagen beide Weichenbereiche',
    (count) => {
      const { s, c, station } = arrival(side, count);
      const stop = stationArrival(s, c, station)!.position;
      expect(stop.edgeId).toBe('g4');
      applyCommand(
        s,
        {
          type: 'driveTo',
          consistId: c.id,
          edgeId: stop.edgeId,
          distance: stop.distance,
        },
        true,
      );
      for (let i = 0; i < 20000 && (c.journey || c.target !== null); i++)
        tick(s);
      expect(c.speed).toBe(0);
      const front = locate(s.network, c.path, c.head);
      expect(front.edgeId, c.status).toBe(stop.edgeId);
      expect(front.distance).toBeCloseTo(stop.distance);
      expect(stationHaltReached(s, c)?.position).toEqual(stop);
      const { low, high } = stationLimits(s.network, stop.edgeId);
      const cars = occupancy(s).filter((o) => o.consistId === c.id);
      expect(cars).toHaveLength(count + 1);
      for (const o of cars) {
        expect(o.edgeId).toBe(stop.edgeId);
        expect(o.low).toBeGreaterThanOrEqual(low);
        expect(o.high).toBeLessThanOrEqual(high);
      }
      const edge = s.network.edges[stop.edgeId];
      for (const sw of s.network.switches.filter((sw) =>
        [edge.from, edge.to].includes(sw.nodeId),
      ))
        expect(switchLockReason(s, sw.id)).toBeNull();
    },
  );

  it(
    'wählt bei knapper Nutzlänge aus ' +
      side +
      ' ein Ausweichgleis oder wartet',
    () => {
      const { s, c, station } = arrival(side, 16);
      const short = { ...c, vehicleIds: c.vehicleIds.slice(0, 2) };
      const first = stationArrival(s, short, station)!.position;
      const rearSignal = s.network.signals.find(
        (sig) =>
          sig.position.edgeId === first.edgeId &&
          sig.position.direction === -first.direction,
      )!;
      const exit = s.network.signals.find(
        (sig) =>
          sig.position.edgeId === first.edgeId &&
          sig.position.direction === first.direction,
      )!;
      rearSignal.position.distance = first.distance - first.direction * 50;
      exit.position.distance =
        rearSignal.position.distance +
        first.direction * (consistLength(s, c) - 0.01);
      expect(stationArrival(s, short, station)?.position).toEqual(first);
      expect(stationArrival(s, c, station)).toBeUndefined();
      s.consists = s.consists.filter((x) => x.id !== 'c3');
      expect(stationArrival(s, c, station)?.position.edgeId).toBe('g3');
    },
  );
}

it('hält die Weiche bis zum letzten Wagen gesperrt', () => {
  const { s, c } = arrival('west', 16);
  c.path = [{ edgeId: 'g4', direction: 1 }];
  const sw = s.network.switches.find(
    (x) => x.nodeId === s.network.edges.g4.from,
  )!;
  const limit = s.network.turnouts.find((x) => x.switchId === sw.id)!.clearance
    .g4;
  c.head = limit + consistLength(s, c) - 0.01;
  expect(switchLockReason(s, sw.id)).toContain('Fahrzeuge');
  c.head += 0.02;
  expect(switchLockReason(s, sw.id)).toBeNull();
});

it('räumt beim Abstellen der Güterwagen und Umsetzen des Pw die Weichen', () => {
  const s = loadingWorld();
  parkShunterInShed(s);
  s.interlockingMode = 'automatic';
  applyCommand(s, { type: 'requestFreight' });
  const seen = new Set<string>();
  const stops = [
    'clearingWest',
    'returnEast',
    'pwClearingWest',
    'pwBypass',
    'pwCoupling',
    'pwLeaving',
  ];
  for (let i = 0; i < 120000 && seen.size < stops.length; i++) {
    tick(s);
    const f = s.freight!;
    if (!stops.includes(f.phase) || seen.has(f.phase)) continue;
    seen.add(f.phase);
    const vehicles = new Set([
      ...f.incomingIds,
      f.locomotiveId,
      'uebergabe-pw',
    ]);
    for (const sw of s.network.switches)
      expect(
        switchOccupants(s, sw).filter((o) => vehicles.has(o.vehicleId)),
        f.phase + ' ' + sw.id,
      ).toEqual([]);
    for (const o of occupancy(s)) {
      if (
        !vehicles.has(o.vehicleId) ||
        !stationOf(s.network).trackIds.includes(o.edgeId)
      )
        continue;
      const { low, high } = stationLimits(s.network, o.edgeId);
      expect(o.low).toBeGreaterThanOrEqual(low);
      expect(o.high).toBeLessThanOrEqual(high);
    }
  }
  expect([...seen]).toEqual(stops);
});
