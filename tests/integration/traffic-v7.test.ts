import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { signalAspect, signalLocked } from '../../src/simulation/signalling';
import { requiredPoints } from '../../src/simulation/interlocking';
import { clearanceMarker } from '../../src/simulation/trackwork';
import type { GameState } from '../../src/shared/types';
function until(s: GameState, done: () => boolean, max = 50000) {
  for (let i = 0; i < max && !done(); i++) {
    tick(s);
    const train = s.consists.find((c) => c.id === s.passenger?.consistId);
    if (train && !train.offstage) {
      expect(train.movementMode).toBe('train');
      for (const r of s.reservations.filter((r) => r.consistId === train.id))
        expect(r.mode).toBe('train');
    }
  }
  expect(
    done(),
    JSON.stringify({
      p: s.passenger,
      f: s.freight,
      c: s.consists.map((c) => ({
        id: c.id,
        status: c.status,
        plan: c.plan,
        target: c.target,
      })),
    }),
  ).toBe(true);
}
function park(s: GameState) {
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, { type: 'switch', switchId: 'W07' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'depot',
    distance: s.network.edges.depot.geometry.length - 20,
  });
  until(s, () => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
}
function noOverlap(s: GameState) {
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
}
it('fährt zum ersten zuständigen Halt zeigenden Rangiersignal, speichert das Ziel und setzt automatisch fort', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  expect(c.target).toBe(175);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  until(s, () => c.target === null);
  expect(c.head).toBe(175);
  expect(c.plan).toEqual({ edgeId: 'g1', distance: 300 });
  expect(validateSave(s)).toEqual(s);
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(175);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  until(s, () => c.target === null);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
});
it('erlaubt nach manueller Festlegung die Signalfreigabe und hält andernfalls vor dem Signal', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  expect(signalLocked(s, 'SpW')).toBe(false);
  expect(signalAspect(s, 'SpW')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  expect(c.target).toBe(175);
  until(s, () => c.target === null);
  expect(c.plan?.distance).toBe(300);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  until(s, () => c.target === null);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
});
it('hält die T11 vollständig am Bahnsteig, fährt weiter und kehrt aus der Gegenrichtung zurück', () => {
  const s = createWorld();
  park(s);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  until(s, () => s.passenger?.phase === 'boarding');
  expect(s.passenger!.dwellRemaining).toBe(60);
  const c = s.consists.find((c) => c.id === 'personenzug')!;
  expect(
    occupancy(s)
      .filter((o) => o.consistId === c.id)
      .every((o) => o.edgeId === 'g1' && o.low >= 220 && o.high <= 400),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
  const loaded = validateSave(s);
  for (let i = 0; i < 100; i++) {
    tick(s);
    tick(loaded);
  }
  expect(loaded).toEqual(s);
  until(s, () => s.passenger!.completedVisits === 1);
  expect(c.offstage).toBe('west');
  expect(validateSave(s)).toEqual(s);
  until(s, () => s.passenger!.stops === 2);
  expect(s.passenger!.direction).toBe('eastbound');
  until(s, () => s.passenger!.completedVisits === 2);
  expect(c.offstage).toBe('east');
  expect(c.vehicleIds).toEqual([
    't11-01',
    'personenwagen-1',
    'personenwagen-2',
    'personenwagen-3',
  ]);
  expect(validateSave(s)).toEqual(s);
  noOverlap(s);
});
it('wartet mit der T11 vor Hp0 und lässt im manuellen Stellwerk erst nach Freigabe und Start einfahren', () => {
  const s = createWorld();
  park(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 900 });
  until(s, () => s.passenger?.phase === 'atSignal');
  const c = s.consists.find((c) => c.id === 'personenzug')!;
  until(s, () => !!c.plan);
  expect(locate(s.network, c.path, c.head).distance).toBe(95);
  for (const [id, branch] of requiredPoints(
    s,
    c,
    c.plan!.edgeId,
    c.plan!.distance,
  ))
    if (s.network.switches.find((sw) => sw.id === id)!.active !== branch)
      applyCommand(s, { type: 'switch', switchId: id });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  applyCommand(s, { type: 'startRoute', routeId: 'F-personenzug' });
  expect(s.reservations[0].phase).toBe('set');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  applyCommand(s, { type: 'startRoute', routeId: 'F-personenzug' });
  until(s, () => s.passenger!.phase === 'boarding');
  expect(validateSave(s)).toEqual(s);
});
it('grenzt Weichen mit sichtbaren Grenzzeichen zwischen den abzweigenden Gleisen ab', () => {
  const s = createWorld();
  for (const sw of s.network.switches) {
    const m = clearanceMarker(s.network, sw.id);
    expect(m).not.toBeNull();
    expect(Number.isFinite(m!.x) && Number.isFinite(m!.y)).toBe(true);
  }
});
// Long simulation (up to 50 000 fixed steps): own timeout for slower CI runners.
it(
  'teilt die Streckenressourcen zwischen T11 und G8.1 ohne überlappende Fahrzeuge',
  { timeout: 20000 },
  () => {
    const s = createWorld();
    park(s);
    applyCommand(s, { type: 'requestFreight' });
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 900,
    });
    for (
      let i = 0;
      i < 50000 &&
      (s.freight!.phase !== 'waiting' || s.passenger!.completedVisits < 1);
      i++
    ) {
      tick(s);
      if (i % 1000 === 0) {
        noOverlap(s);
        expect(validateSave(s)).toEqual(s);
      }
    }
    expect(
      s.freight!.phase,
      JSON.stringify({ f: s.freight, p: s.passenger }),
    ).toBe('waiting');
    expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(1);
    expect(s.consists.find((c) => c.id === 'uebergabe')!.offstage).toBe('east');
  },
);
it('löst nach der letzten geräumten Weiche während der Fahrt auf und schützt den Restfahrweg bis zum Halt', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  expect(s.reservations[0].released).toBe(false);
  until(s, () => s.reservations[0].switches.length === 0);
  expect(c.speed).toBeGreaterThan(0);
  const target = c.target;
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  expect(s.reservations[0].released).toBe(true);
  expect(c.target).toBe(target);
  expect(
    s.reservations[0].sections.some((section) => section.edgeId === 'g1'),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
  until(s, () => c.target === null);
  expect(s.reservations).toHaveLength(0);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
});
it('migriert aktive v6-Reservierungen ohne Positionssprung und setzt deterministisch fort', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 500; i++) tick(s);
  const old = structuredClone(s);
  oldNetworkSignals(old);
  oldAuthorities(old);
  const raw = { ...old, version: 6 };
  const before = structuredClone(raw),
    loaded = validateSave(raw);
  expect(raw).toEqual(before);
  expect(loaded.consists).toEqual(s.consists);
  expect(loaded.version).toBe(22);
  const copy = validateSave(loaded);
  for (let i = 0; i < 1000; i++) {
    tick(loaded);
    tick(copy);
  }
  expect(copy).toEqual(loaded);
});
import { oldAuthorities, oldNetworkSignals } from '../helpers/legacy';
it('wählt bei mehreren Halt zeigenden Signalen das erste in Fahrtrichtung', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  expect(c.target).toBe(175);
  until(s, () => c.target === null);
  expect(c.signalWait?.signalId).toBe('SpW');
  expect(validateSave(s)).toEqual(s);
});
