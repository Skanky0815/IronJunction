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
import { t3BeforeA } from '../helpers/west-entry';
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
  expect(switchLockReason(s, 'W01')).toContain('Fw · Hs W');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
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
  expect(c.head).toBe(170);
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(170);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(170);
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
    c = t3BeforeA(s);
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'east',
    distance: 200,
  });
  until(s, () => c.target === null);
  expect(c.signalWait?.signalId).toBe('P2');
  expect(c.journey?.edgeId).toBe('east');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'outbound',
  });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'P2' });
  expect(s.preparedRoutes.find((p) => p.signalId === 'P2')).toMatchObject({
    edgeId: 'approachEast',
  });
  for (const id of ['W13', 'W18'])
    expect(switchLockReason(s, id)).toContain('Signal P2');
  applyCommand(s, { type: 'signal', signalId: 'Sp2o', enabled: true });
  applyCommand(s, { type: 'signal', signalId: 'P2', enabled: true });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).edgeId).toBe('east');
});
it('weist unterbrochene oder belegte Fahrwege atomar ab und verstellt auch im Automatikmodus keine Weiche', () => {
  const s = createWorld();
  expect(detectRoute(s, 'Sp3w')).toBeNull();
  const points = s.network.switches.map((sw) => sw.active);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'Sp3w' });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.preparedRoutes[0].edgeId).toBe('g1');
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
});
it('stellt A–Gl5 ohne Gleissperrsignal und leitet das Abzweigbild ab', () => {
  const s = createWorld();
  t3BeforeA(s);
  yard(s, 'g4');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes[0].edgeId).toBe('g4');
  expect(signalHasRoute(s, 'Sp4w')).toBe(false);
  expect(signalHasRoute(s, 'Q2')).toBe(false);
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'A')).toBe('diverging');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-A' });
  expect(signalAspect(s, 'A')).toBe('halt');
});

it('übernimmt SpW–Gl5 beim Rangieren aus dem Westkopf und lässt A auf Hp0', () => {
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
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.target).toBeNull();
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([c.id]);
  expect(s.reservations[0].mode).toBe('shunt');
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g4',
    distance: 160,
  });
});
it('hält eine Zugfahrt bis zur Hauptsignalfreigabe vor A an', () => {
  const s = createWorld(),
    c = t3BeforeA(s);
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
  until(s, () => c.signalWait?.signalId === 'A' && c.target === null);
  expect(s.preparedRoutes).toHaveLength(1);
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  until(s, () => !c.journey);
  const at = locate(s.network, c.path, c.head);
  expect(at.edgeId).toBe('g4');
  expect(at.distance).toBeCloseTo(160, 6);
});

it('führt alle möglichen Fahrstraßen je Stellwerk dauerhaft und unabhängig von Weichen, Aufträgen und Belegung auf', () => {
  const s = createWorld();
  t3BeforeA(s);
  const before = routeCatalog(s.network, 'Fw');
  expect(
    before
      .filter((r) => r.signalId === 'A')
      .map((r) => r.edgeId)
      .sort(),
  ).toEqual(['g0', 'g1', 'g2', 'g3', 'g4']);
  expect(
    before.filter((r) => r.signalId === 'A').every((r) => !r.partnerSignalId),
  ).toBe(true);
  expect(
    before
      .filter((r) => r.signalId === 'SpW')
      .map((r) => r.edgeId)
      .sort(),
  ).toEqual(['g0', 'g1', 'g2', 'g3', 'g4']);
  expect(new Set(before.map((r) => r.id)).size).toBe(before.length);
  for (const row of before) {
    expect(
      s.network.signals.find((sig) => sig.id === row.signalId)!.interlockingId,
    ).toBe('Fw');
    expect(row.path.at(-1)?.edgeId).toBe(row.edgeId);
  }
  yard(s, 'g2');
  expect(routeCatalog(s.network, 'Fw')).toEqual(before);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.message).toContain('Hinweis');
  expect(s.events.at(-1)?.message).toContain('belegt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-A' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(routeCatalog(s.network, 'Fw')).toEqual(before);
  expect(s.consists[0].journey).toBeUndefined();
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.preparedRoutes[0].edgeId).toBe('g2');
  expect(
    before.find(
      (r) =>
        r.signalId === 'A' &&
        r.edgeId === 'g2' &&
        r.path.some((l) => l.edgeId === 'ab'),
    )!.points,
  ).toEqual([
    { switchId: 'W01', branch: 'ab' },
    { switchId: 'W02', branch: 'g2w' },
    { switchId: 'W16', branch: 'g2w' },
  ]);
});
it('weist veraltete Fahrstraßenschalter atomar ab statt einen anderen Fahrweg zu sperren', () => {
  const s = createWorld();
  t3BeforeA(s);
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

it('weist den falschen Signalhebel beim Ziehen und Zurücklegen im Worker ab', () => {
  const s = createWorld();
  t3BeforeA(s);
  yard(s, 'g4');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  const pull = (hp: 1 | 2, enabled: boolean) =>
    applyCommand(s, { type: 'signal', signalId: 'A', enabled, hp });
  pull(1, true);
  expect(s.events.at(-1)?.message).toContain('Hebel A(2) bedienen');
  expect(signalAspect(s, 'A')).toBe('halt');
  pull(2, true);
  expect(signalAspect(s, 'A')).toBe('diverging');
  pull(1, false);
  expect(signalAspect(s, 'A')).toBe('diverging');
  pull(2, false);
  expect(signalAspect(s, 'A')).toBe('halt');
});
