import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  detectRoute,
  detectedRoutes,
  routeCatalog,
} from '../../src/simulation/detected-routes';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import {
  signalAspect,
  signalHasRoute,
  switchLockReason,
} from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';
function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 30000 && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}
it('erkennt Ziel und Pfad ausschließlich aus den aktuellen Weichenlagen, ohne Auftrag oder Stelländerung', () => {
  const s = createWorld();
  expect(detectRoute(s, 'SpW')?.edgeId).toBe('g1');
  for (const edgeId of ['g2', 'g3', 'g4'] as const) {
    yard(s, edgeId);
    const before = s.network.switches.map((sw) => sw.active);
    expect(detectRoute(s, 'SpW')?.edgeId).toBe(edgeId);
    expect(detectRoute(s, 'A')?.edgeId).toBe(edgeId);
    expect(s.network.switches.map((sw) => sw.active)).toEqual(before);
  }
  expect(
    detectedRoutes(s, 'Fw').every(
      (r) =>
        s.network.signals.find((sig) => sig.id === r.signalId)!
          .interlockingId === 'Fw',
    ),
  ).toBe(true);
  expect(s.consists[0].journey).toBeUndefined();
});
it('berechnet den Fahrweg beim Sperren neu und hält dessen Signal bis zur ausdrücklichen Freigabe auf Halt', () => {
  const s = createWorld();
  expect(detectRoute(s, 'SpW')?.edgeId).toBe('g1');
  yard(s, 'g2');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.preparedRoutes[0].edgeId).toBe('g2');
  expect(signalAspect(s, 'SpW')).toBe('halt');
  expect(signalHasRoute(s, 'SpW')).toBe(true);
  expect(switchLockReason(s, 'W01')).toContain('V-SpW');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-SpW' });
  expect(signalHasRoute(s, 'SpW')).toBe(false);
  expect(signalAspect(s, 'SpW')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(s.network.signals.find((sig) => sig.id === 'SpW')!.enabled).toBe(
    false,
  );
  expect(s.events.at(-1)?.message).toContain('Zuerst');
});
it('wartet trotz Freigabeanforderung vor dem Signal bis der erkannte Fahrweg gesperrt und sein Signal gestellt wurde', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  expect(c.head).toBe(175);
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(175);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(175);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([c.id]);
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
  expect(validateSave(s)).toEqual(s);
});
it('prüft bei Zugfahrten auch das nächste Signal hinter einer übernommenen Einfahrt erneut', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'east',
    distance: 200,
  });
  until(s, () => c.target === null);
  expect(c.signalWait?.signalId).toBe('P1');
  expect(c.journey?.edgeId).toBe('east');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'P1' });
  // Fo's exit route ends before SpI: Fo never locks Ai's points W05/W06.
  expect(s.preparedRoutes.find((p) => p.signalId === 'P1')).toMatchObject({
    edgeId: 'de',
  });
  for (const id of ['W05', 'W06']) expect(switchLockReason(s, id)).toBeNull();
  applyCommand(s, { type: 'signal', signalId: 'P1', enabled: true });
  until(s, () => c.signalWait?.signalId === 'SpI' && c.target === null);
  expect(c.journey?.edgeId).toBe('east');
  // Ai takes over beyond its independent ground signal SpI.
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpI' });
  applyCommand(s, { type: 'signal', signalId: 'SpI', enabled: true });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).edgeId).toBe('east');
});
it('weist unterbrochene oder belegte Fahrwege atomar ab und verstellt auch im Automatikmodus keine Weiche', () => {
  const s = createWorld();
  expect(detectRoute(s, 'Sp2w')).toBeNull();
  const points = s.network.switches.map((sw) => sw.active);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'Sp2w' });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.preparedRoutes[0].edgeId).toBe('g1');
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
});
it('gibt bei gesperrtem A–Gl4 auch den zugehörigen Signalhebel SpW frei und leitet das Fahrtbild ab', () => {
  const s = createWorld();
  yard(s, 'g4');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes[0].edgeId).toBe('g4');
  expect(signalHasRoute(s, 'SpW')).toBe(true);
  expect(signalAspect(s, 'SpW')).toBe('halt');
  expect(signalHasRoute(s, 'Sp3w')).toBe(false);
  expect(signalHasRoute(s, 'Q1')).toBe(false);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'A')).toBe('diverging');
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-A' });
  expect(signalHasRoute(s, 'SpW')).toBe(false);
  expect(signalAspect(s, 'SpW')).toBe('halt');
});

it('übernimmt A–Gl4 beim Rangieren nach SpW-Freigabe automatisch und lässt A auf Hp0', () => {
  const s = createWorld(),
    c = s.consists[0];
  yard(s, 'g4');
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g4',
    distance: 160,
  });
  until(s, () => c.target === null);
  expect(c.signalWait?.signalId).toBe('SpW');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.target).toBeNull();
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([c.id]);
  expect(s.reservations[0].mode).toBe('shunt');
  expect(
    s.reservations[0].signals.every(
      (a) =>
        s.network.signals.find((sig) => sig.id === a.signalId)!.kind ===
        'ground',
    ),
  ).toBe(true);
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g4',
    distance: 160,
  });
});
it('hält eine Zugfahrt trotz SpW-Freigabe bis zur Hauptsignalfreigabe vor A an', () => {
  const s = createWorld(),
    c = s.consists[0];
  yard(s, 'g4');
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g4',
    distance: 160,
  });
  until(s, () => c.target === null);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  until(s, () => c.signalWait?.signalId === 'A' && c.target === null);
  expect(s.preparedRoutes).toHaveLength(1);
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g4',
    distance: 160,
  });
});

it('führt alle möglichen Fahrstraßen je Stellwerk dauerhaft und unabhängig von Weichen, Aufträgen und Belegung auf', () => {
  const s = createWorld();
  const before = routeCatalog(s.network, 'Fw');
  expect(
    before
      .filter((r) => r.signalId === 'A')
      .map((r) => r.edgeId)
      .sort(),
  ).toEqual(['g1', 'g2', 'g3', 'g4']);
  expect(
    before
      .filter((r) => r.signalId === 'SpW')
      .map((r) => r.edgeId)
      .sort(),
  ).toEqual(['g1', 'g2', 'g3', 'g4']);
  expect(new Set(before.map((r) => r.id)).size).toBe(before.length);
  for (const row of before) {
    expect(
      s.network.signals.find((sig) => sig.id === row.signalId)!.interlockingId,
    ).toBe('Fw');
    expect(row.path.at(-1)?.edgeId).toBe(row.edgeId);
  }
  yard(s, 'g2');
  expect(routeCatalog(s.network, 'Fw')).toEqual(before);
  // Gl2 is occupied by wagons: the train route can be locked with a notice,
  // but its main signal stays at Halt; the shunting route is granted (#16).
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.message).toContain('Hinweis');
  expect(s.events.at(-1)?.message).toContain('belegt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-A' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(routeCatalog(s.network, 'Fw')).toEqual(before);
  expect(s.consists[0].journey).toBeUndefined();
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.preparedRoutes[0].edgeId).toBe('g2');
  expect(
    before.find((r) => r.signalId === 'A' && r.edgeId === 'g2')!.points,
  ).toEqual([
    { switchId: 'W01', branch: 'ab' },
    { switchId: 'W02', branch: 'g2' },
  ]);
});
it('weist veraltete Fahrstraßenschalter atomar ab statt einen anderen Fahrweg zu sperren', () => {
  const s = createWorld();
  yard(s, 'g4');
  const before = s.network.switches.map((sw) => sw.active);
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: 'A',
    expectedEdgeId: 'g1',
  });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.network.switches.map((sw) => sw.active)).toEqual(before);
  expect(s.events.at(-1)?.message).toContain('Weichenlage geändert');
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: 'A',
    expectedEdgeId: 'g4',
  });
  expect(s.preparedRoutes[0].edgeId).toBe('g4');
  expect(validateSave(s)).toEqual(s);
});
