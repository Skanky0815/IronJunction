import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { configurePassenger } from '../../src/simulation/passenger';
import { requestFreight } from '../../src/simulation/freight';
import { locate, occupancy, vehiclePoses } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { signalAspect } from '../../src/simulation/signalling-aspects';
import { runUntil } from '../helpers/scenario';
import { dueNow, grantOffers } from '../helpers/line-arrival';
import { LINE_LAYOUT, eastLine } from '../../src/simulation/world-line-layout';

const VN = eastLine(LINE_LAYOUT.entryDistant, true);

function clearWest() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

function consist(
  s: GameState,
  service: 'express' | 'rapid' | 'goods' | 'special',
) {
  return s.consists.find((c) => c.id === s[service]!.consistId)!;
}

const STATION = ['east', 'ef', 'de', 'g1', 'west'];

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  return parts.every((a) =>
    parts.every(
      (b) =>
        a.consistId === b.consistId ||
        a.edgeId !== b.edgeId ||
        a.high <= b.low + 1e-6 ||
        b.high <= a.low + 1e-6,
    ),
  );
}

describe('Durchfahrende Züge', () => {
  it('lässt den S ohne Halt durch Gleis 2 fahren', () => {
    const s = clearWest();
    configureThrough(s, 'rapid', true, 1800);
    let slowest = Infinity;
    const distant = new Set<string>();
    runUntil(
      s,
      (s) => {
        const c = consist(s, 'rapid');
        const f = c.offstage ? null : locate(s.network, c.path, c.head);
        if (f?.edgeId === VN.edgeId && Math.abs(f.distance - VN.distance) < 30)
          distant.add(signalAspect(s, 'Vn'));
        if (
          !c.offstage &&
          STATION.includes(locate(s.network, c.path, c.head).edgeId)
        )
          slowest = Math.min(slowest, c.speed);
        return s.rapid!.completedVisits === 1;
      },
      40000,
    );
    expect(slowest).toBeGreaterThan(10);
    expect([...distant]).toEqual(['proceed']);
    const entry = s.timetable.entries.find((e) => e.service === 'rapid')!;
    expect(entry).toMatchObject({ category: 'S', number: 12 });
    expect(entry.plannedDeparture).toBe(entry.plannedArrival);
    expect(entry.arrival).not.toBeNull();
    expect(entry.departure).toBeGreaterThan(entry.arrival!);
    expect(s.rapid!.direction).toBe('eastbound');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('wechselt beim D zwischen P 8 und T 18 und behält die Zuordnung im Spielstand', () => {
    const s = clearWest();
    configureThrough(s, 'express', true, 1800);
    const count = Object.keys(s.vehicles).length;
    for (const [index, model] of [
      'Preußische P 8',
      'Preußische T 18',
      'Preußische P 8',
    ].entries()) {
      runUntil(s, (state) => state.express!.visit === index + 1, 50000);
      const c = consist(s, 'express');
      expect(c.vehicleIds[0]).toBe(s.express!.locomotiveId);
      expect(s.vehicles[c.vehicleIds[0]].model).toBe(model);
      expect(Object.keys(s.vehicles)).toHaveLength(count);
      expect(noOverlaps(s)).toBe(true);
      expect(validateSave(structuredClone(s))).toEqual(s);
    }
  });

  it('wechselt zwischen G 8.1 und G 10 mit dem Pwg jeweils zur Lok', () => {
    const s = clearWest();
    configureThrough(s, 'goods', true, 1800);
    const directions = new Set<string>();
    for (let visit = 1; visit <= 3; visit++) {
      runUntil(
        s,
        (s) => s.goods!.phase === 'scheduled' && !consist(s, 'goods').train,
        40000,
      );
      dueNow(s, 'goods');
      runUntil(s, (s) => s.goods!.phase === 'passing', 40000);
      directions.add(s.goods!.direction);
      expect(s.goods!.siding).toBeNull();
      assertPackWagon(s);
      expect(validateSave(structuredClone(s))).toEqual(s);
      const tampered = structuredClone(s);
      tampered.vehicles[consist(s, 'goods').vehicleIds[1]].facing = 1;
      expect(() => validateSave(tampered)).toThrow(
        'Ungültiger Durchgangsfahrplan.',
      );
      runUntil(s, (s) => s.goods!.completedVisits === visit, 40000);
    }
    expect([...directions].sort()).toEqual(['eastbound', 'westbound']);
    expect(s.goods!.overtakes).toBe(0);
  });

  it('stellt den Dg ins Überholgleis, bis der Schnellzug durchgefahren ist', () => {
    const s = clearWest();
    configureThrough(s, 'goods', true, 1800);
    configureThrough(s, 'express', true, 1800);
    dueNow(s, 'goods');
    runUntil(s, (s) => s.goods!.phase === 'overtaking', 40000);
    const siding = s.goods!.siding!;
    expect(s.network.stations![0].freightTrackIds).toContain(siding);
    const goods = consist(s, 'goods');
    expect(
      occupancy(s)
        .filter((o) => o.consistId === goods.id)
        .every((o) => o.edgeId === siding),
    ).toBe(true);
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(
      s,
      (s) => {
        expect(noOverlaps(s)).toBe(true);
        if (s.express!.completedVisits === 0)
          expect(['entering', 'overtaking']).toContain(s.goods!.phase);
        return s.goods!.completedVisits === 1;
      },
      40000,
    );
    expect(s.express!.completedVisits).toBe(1);
    expect(s.goods!.overtakes).toBe(1);
    const [dg, d] = (['goods', 'express'] as const).map((id) =>
      s.timetable.entries.find((e) => e.service === id)!,
    );
    expect(d.departure!).toBeLessThan(dg.departure!);
    expect(dg.departure! - dg.plannedDeparture!).toBeGreaterThan(0);
  });

  it('fährt im manuellen Stellwerk nur nach Signalbedienung ein', () => {
    const s = clearWest();
    applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
    configureThrough(s, 'express', true, 1800);
    for (let i = 0; i < 20 * 60 * 25; i++) {
      tick(s);
      grantOffers(s);
    }
    const c = consist(s, 'express');
    const front = locate(s.network, c.path, c.head);
    expect(front.edgeId).toBe('east');
    expect(c.speed).toBe(0);
    expect(c.status).toContain('Signal N');
  });

  it.each([false, true])(
    'hält den Mischbetrieb mit weiteren Dg-Anforderungen (%s) frei',
    (repeat) => {
      const s = clearWest();
      configurePassenger(s, true, 900);
      requestFreight(s);
      configureThrough(s, 'goods', true, 1800);
      configureThrough(s, 'express', true, 1800);
      configureThrough(s, 'special', true, 3600);
      assertPackWagon(s, 'special');
      const fleet = Object.keys(s.vehicles).length;
      for (let i = 0; i < 3 * 3600 * 20; i++) {
        tick(s);
        if (
          repeat &&
          i % 36000 === 0 &&
          s.goods!.phase === 'scheduled' &&
          !consist(s, 'goods').train
        )
          dueNow(s, 'goods');
        if (i % 200 === 0) expect(noOverlaps(s)).toBe(true);
      }
      expect(Object.keys(s.vehicles)).toHaveLength(fleet);
      expect(s.special!.completedVisits).toBeGreaterThanOrEqual(1);
      expect(s.passenger!.stops).toBeGreaterThanOrEqual(
        s.passenger!.completedVisits,
      );
      expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(3);
      expect(s.express!.completedVisits).toBeGreaterThanOrEqual(3);
      if (repeat) expect(s.goods!.completedVisits).toBeGreaterThanOrEqual(3);
      else expect(s.goods!.completedVisits).toBe(1);
      expect(s.freight!.phase).toBe('waiting');
      expect(validateSave(structuredClone(s))).toEqual(s);
    },
    150000,
  );

  it('weist ungültige Durchgangsfahrpläne im Spielstand ab', () => {
    const s = clearWest();
    configureThrough(s, 'express', true, 1800);
    const sided = structuredClone(s);
    sided.express!.siding = 'g2';
    expect(() => validateSave(sided)).toThrow('Ungültiger Durchgangsfahrplan.');
    const onstage = structuredClone(s);
    onstage.express!.phase = 'passing';
    expect(() => validateSave(onstage)).toThrow(
      'Durchgangszug außerhalb seines Fahrplans.',
    );
  });
});

function assertPackWagon(s: GameState, service: 'goods' | 'special' = 'goods') {
  const c = consist(s, service),
    [locoId, wagonId] = c.vehicleIds;
  const g10 = service === 'special' || s.goods!.visit % 2 === 0;
  expect(locoId).toBe(s[service]!.locomotiveId);
  expect(s.vehicles[locoId].model).toBe(
    g10 ? 'Preußische G 10' : 'Preußische G 8.1',
  );
  expect(wagonClass(s.vehicles[wagonId].model)?.key).toBe(
    service === 'special' ? 'pw3' : 'pwg',
  );
  expect(s.vehicles[wagonId].facing).toBe(-1);
  const poses = vehiclePoses(s),
    loco = poses.find((p) => p.id === locoId)!,
    wagon = poses.find((p) => p.id === wagonId)!;
  const dx = loco.x - wagon.x,
    dy = loco.y - wagon.y;
  expect(
    -Math.cos(wagon.angle) * dx - Math.sin(wagon.angle) * dy,
  ).toBeGreaterThan(0);
}
