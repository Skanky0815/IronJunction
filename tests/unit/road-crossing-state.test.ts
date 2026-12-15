import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { blockAt } from '../../src/simulation/blocks';
import type { RouteReservation } from '../../src/shared/types';
import { roadCrossingSite } from '../../src/rendering/road-crossing-site';
import {
  roadCrossingDemand,
  roadCrossingMotion,
} from '../../src/rendering/road-crossing-state';

function setup() {
  const s = createWorld();
  const site = roadCrossingSite(s.network)!;
  const block = blockAt(s.network, site.edgeId, site.distance)!;
  return {
    s,
    site,
    range: block.ranges.find((r) => r.edgeId === site.edgeId)!,
  };
}

function reservation(
  edgeId: string,
  low: number,
  high: number,
): RouteReservation {
  return {
    id: 'crossing-test',
    consistId: 'c1',
    mode: 'train',
    phase: 'set',
    released: false,
    start: 0,
    headAtStart: 0,
    end: high,
    sections: [{ edgeId, low, high, legIndex: 0, releaseAt: high }],
    switches: [],
    crossings: [],
    signals: [],
    flankSwitches: [],
    flankSignals: [],
  };
}

describe('Straßenschranke am vorhandenen Block', () => {
  it('bewegt Baum und Kurbel zwischen zwei Simulationsschritten synchron', () => {
    const { s, site } = setup();
    const previous = { open: 0.5, time: s.time - 0.05 };
    const time = previous.time + 1 / 60;
    const frame = roadCrossingMotion(s, site, previous, time);
    expect(frame.open).toBeCloseTo(0.5 + 1 / 720, 8);
    expect(frame.attendant.crank).toBeCloseTo(frame.open * Math.PI * 12, 8);
    expect(roadCrossingMotion(s, site, frame, time).open).toBe(frame.open);
  });

  it('schließt bei einer Reservierung entfernt vom Straßenquerschnitt', () => {
    const { s, site, range } = setup();
    s.reservations.push(
      reservation(site.edgeId, range.high - 2, range.high - 1),
    );
    expect(roadCrossingDemand(s, site)).toMatchObject({
      close: true,
      occupied: false,
      crossingOccupied: false,
    });
    expect(
      roadCrossingMotion(s, site, { open: 1, time: s.time - 6 }).open,
    ).toBeCloseTo(0.5);
  });

  it('berücksichtigt vorbereitete Fahrstraßen ohne zugeordneten fahrenden Zug', () => {
    const { s, site, range } = setup();
    s.preparedRoutes.push({
      id: 'prepared-crossing',
      signalId: 'N',
      edgeId: site.edgeId,
      distance: site.distance,
      path: [{ edgeId: site.edgeId, direction: 1 }],
      reservation: reservation(site.edgeId, range.low, range.high),
    });
    expect(roadCrossingDemand(s, site).close).toBe(true);
  });

  it('bleibt auch nach Räumung der Straße bei verbleibender Blockreservierung geschlossen', () => {
    const { s, site, range } = setup();
    s.reservations.push(
      reservation(site.edgeId, range.high - 2, range.high - 1),
    );
    const closed = { open: 0, time: s.time - 20 };
    expect(roadCrossingMotion(s, site, closed).open).toBe(0);
    s.reservations = [];
    expect(
      roadCrossingMotion(s, site, { open: 0, time: s.time - 6 }).open,
    ).toBeCloseTo(0.5);
  });

  it.each([1, -1] as const)(
    'hält bei tatsächlicher Belegung und Fahrtrichtung %i sicher geschlossen',
    (direction) => {
      const { s, site } = setup();
      const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
      c.path = [{ edgeId: site.edgeId, direction }];
      c.head =
        direction === 1
          ? site.distance
          : s.network.edges[site.edgeId].geometry.length - site.distance;
      c.target = null;
      const frame = roadCrossingMotion(s, site, { open: 1, time: s.time });
      expect(frame.open).toBe(0);
      expect(frame.attendant.visible).toBe(true);
      expect(frame.occupied).toBe(true);
    },
  );

  it('bleibt für abgestellte Fahrzeuge im Block auch außerhalb der Straße geschlossen', () => {
    const { s, site, range } = setup();
    const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    c.path = [{ edgeId: site.edgeId, direction: 1 }];
    c.head = range.low + s.vehicles['lok-01'].length + 2;
    c.target = null;
    expect(roadCrossingDemand(s, site)).toMatchObject({
      close: true,
      occupied: true,
      crossingOccupied: false,
    });
    expect(
      roadCrossingMotion(s, site, { open: 0, time: s.time - 30 }).open,
    ).toBe(0);
  });

  it('friert in Pause ein und initialisiert nach zurückgesetzter Zeit aus dem Blockstatus', () => {
    const { s, site, range } = setup();
    s.paused = true;
    s.reservations.push(reservation(site.edgeId, range.low, range.high));
    expect(roadCrossingMotion(s, site, { open: 0.4, time: s.time }).open).toBe(
      0.4,
    );
    expect(
      roadCrossingMotion(s, site, { open: 1, time: s.time + 10 }).open,
    ).toBe(0);
    s.reservations = [];
    expect(
      roadCrossingMotion(s, site, { open: 0, time: s.time + 10 }).open,
    ).toBe(1);
  });

  it('öffnet bei nur fremd reserviertem Block und blendet den Wärter nach dem Öffnen aus', () => {
    const { s, site } = setup();
    s.reservations.push(reservation('g1', 150, 160));
    const frame = roadCrossingMotion(s, site, { open: 0, time: s.time - 12 });
    expect(frame.open).toBe(1);
    expect(roadCrossingMotion(s, site, frame).attendant.visible).toBe(false);
  });
});
