import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { configurePassenger } from '../../src/simulation/passenger';
import { requestFreight } from '../../src/simulation/freight';
import { locate, occupancy, vehiclePoses } from '../../src/simulation/track';
import { OVERTAKING_TRACKS } from '../../src/simulation/through-routes';
import { validateSave } from '../../src/persistence/save';
import { signalAspect } from '../../src/simulation/signalling-aspects';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest() {
  const s = createWorld();
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

function consist(s: GameState, service: 'express' | 'goods' | 'special') {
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
  it('lässt den Schnellzug ohne Halt durch Gleis 2 fahren', () => {
    const s = clearWest();
    configureThrough(s, 'express', true, 1800);
    let slowest = Infinity;
    const distant = new Set<string>();
    runUntil(
      s,
      (s) => {
        const c = consist(s, 'express');
        const f = c.offstage ? null : locate(s.network, c.path, c.head);
        if (f?.edgeId === 'east' && Math.abs(f.distance - 340) < 30)
          distant.add(signalAspect(s, 'Vn'));
        if (
          !c.offstage &&
          STATION.includes(locate(s.network, c.path, c.head).edgeId)
        )
          slowest = Math.min(slowest, c.speed);
        return s.express!.completedVisits === 1;
      },
      40000,
    );
    expect(slowest).toBeGreaterThan(10);
    expect([...distant]).toEqual(['proceed']);
    const entry = s.timetable.entries.find((e) => e.service === 'express')!;
    expect(entry).toMatchObject({ category: 'D', number: 102 });
    expect(entry.plannedDeparture).toBe(entry.plannedArrival);
    expect(entry.arrival).not.toBeNull();
    expect(entry.departure).toBeGreaterThan(entry.arrival!);
    expect(s.express!.direction).toBe('eastbound');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('führt die G8.1 und den zur Lok ausgerichteten Pwg bei beiden Durchfahrten', () => {
    const s = clearWest();
    configureThrough(s, 'goods', true, 1800);
    const directions = new Set<string>();
    for (let visit = 1; visit <= 2; visit++) {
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
    runUntil(s, (s) => s.goods!.phase === 'overtaking', 40000);
    const siding = s.goods!.siding!;
    expect(OVERTAKING_TRACKS).toContain(siding);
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
    for (let i = 0; i < 20 * 60 * 15; i++) tick(s);
    const c = consist(s, 'express');
    const front = locate(s.network, c.path, c.head);
    expect(front.edgeId).toBe('east');
    expect(c.speed).toBe(0);
    expect(c.status).toContain('Signal N');
  });

  it(
    'verklemmt im Mischbetrieb aller Streckendienste nicht',
    { timeout: 60000 },
    () => {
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
        if (i % 200 === 0) expect(noOverlaps(s)).toBe(true);
      }
      expect(Object.keys(s.vehicles)).toHaveLength(fleet);
      expect(s.special!.completedVisits).toBeGreaterThanOrEqual(1);
      expect(s.passenger!.stops).toBeGreaterThanOrEqual(
        s.passenger!.completedVisits,
      );
      expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(8);
      expect(s.express!.completedVisits).toBeGreaterThanOrEqual(5);
      expect(s.goods!.completedVisits).toBeGreaterThanOrEqual(4);
      expect(s.freight!.phase).toBe('waiting');
      expect(validateSave(structuredClone(s))).toEqual(s);
    },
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
  expect(s.vehicles[locoId].model).toBe('Preußische G 8.1');
  expect(wagonClass(s.vehicles[wagonId].model)?.key).toBe('pwg');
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
