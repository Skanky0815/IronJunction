import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { lineState, lineStatus } from '../../src/simulation/line-blocks';
import { offstageAt, portalById } from '../../src/simulation/portals';
import { consistLength, locate } from '../../src/simulation/track';
import { runUntil } from '../helpers/scenario';
import { arrivedNow, dueNow, grantOffers } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { releaseUsed, setRoute } from '../helpers/manual-routes';
import { validateSave } from '../../src/persistence/save';

function enterGl5(s: GameState) {
  for (let i = 0; i < 60000 && !s.freight!.waitReason.includes('Bahnhof'); i++)
    tick(s);
  setRoute(s, 'N', 'g4');
}

function serve(s: GameState, stop: (s: GameState) => boolean, bypass?: string) {
  let last = '';
  for (let i = 0; i < 20 * 1800 && !stop(s); i++) {
    tick(s);
    grantOffers(s);
    if (stop(s)) return;
    const reason = s.freight!.waitReason;
    if (reason === last) continue;
    last = reason;
    if (reason.includes('befahren')) releaseUsed(s);
    const signal = s.consists.find((c) => c.id === s.freight!.consistId)
      ?.signalWait?.signalId;
    const goal = s.consists.find((c) => c.id === s.freight!.consistId)!.journey
      ?.edgeId;
    if (bypass && signal === 'SpW' && s.freight!.phase === 'pwBypass') {
      setRoute(s, signal, bypass);
      continue;
    }
    if (signal && goal && !setRoute(s, signal, goal)) setRoute(s, signal);
  }
}

it('folgt im manuellen Stellwerk der gestellten Fahrstraße auf ein anderes Umfahrgleis', () => {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'requestFreight' });
  enterGl5(s);
  serve(
    s,
    (s) =>
      s.freight!.phase === 'pwBypass' &&
      s.freight!.waitReason.includes('Signal Fw · Hs W'),
  );
  expect(s.freight!.pwTurnTracks).toEqual({ holding: 'g1', bypass: 'g0' });
  const p = s.consists[2];
  p.path = [{ edgeId: 'g0', direction: 1 }];
  p.head = 300;
  const points = () => s.network.switches.map((sw) => sw.active);
  const loco = () => s.consists.find((c) => c.id === s.freight!.consistId)!;
  const untouched = points();
  const head = loco().head;
  for (let i = 0; i < 400; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(points()).toEqual(untouched);
  expect(loco().head).toBe(head);
  expect(setRoute(s, 'SpW', 'g3')).toBe(true);
  for (let i = 0; i < 200; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(s.freight!.pwTurnTracks).toEqual({ holding: 'g1', bypass: 'g3' });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  serve(s, (s) => s.freight!.phase === 'pwLeaving');
  expect(s.freight!.phase).toBe('pwLeaving');
  expect(loco().vehicleIds).toContain('uebergabe-pw');
});

function packwagenAtP2() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'requestFreight' });
  arrivedNow(s, 'freight');
  for (let i = 0; i < 60; i++) tick(s);
  setRoute(s, 'N', 'g4');
  serve(s, (s) => s.freight!.phase === 'pwLeaving', 'g0');
  releaseUsed(s);
  const incoming = lineState(s, 'east').block;
  if (incoming?.kind !== 'incoming') throw Error('Rückblock fehlt');
  applyCommand(s, {
    type: 'returnBlock',
    lineId: 'east',
    consistId: incoming.consistId,
  });
  const f = s.freight!;
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'outbound',
  });
  applyCommand(s, {
    type: 'offerService',
    lineId: 'east',
    consistId: f.consistId,
    visit: f.visit,
  });
  runUntil(s, () => f.waitReason.includes('Signal P2'));
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'P2' });
  return s;
}

it('löst den Konflikt zwischen Üb vor P2 und D 102 und lässt P 803 auf Gleis 1 einfahren', () => {
  const s = packwagenAtP2();
  configurePassenger(s, true, 1800);
  const p = s.passenger!;
  const c = s.consists.find((c) => c.id === p.consistId)!;
  p.direction = 'eastbound';
  s.trainNumbers.passenger = 1;
  Object.assign(
    c,
    offstageAt(portalById(s.network, 'west'), consistLength(s, c)),
  );
  arrivedNow(s, 'passenger');
  configureThrough(s, 'express', true, 32400);
  dueNow(s, 'express');
  const consistId = s.express!.consistId;
  const east = () => lineState(s, 'east');
  runUntil(s, () => east().offers.some((o) => o.consistId === consistId));
  applyCommand(s, { type: 'grantDispatch', consistId });
  for (const signalId of ['Sp2o', 'P2'])
    applyCommand(s, { type: 'signal', signalId, enabled: true });
  runUntil(s, () => p.phase === 'atSignal' && c.speed === 0 && !!c.signalWait);
  expect(c.train?.number).toBe(803);
  expect(s.freight!.waitReason).toContain('Zustimmung für D 102');
  expect(s.express!.waitReason).toContain('Signal P2');
  expect(lineStatus(s, 'east')).toMatchObject({
    state: 'reserved',
    consistIds: [],
  });
  const back = {
    type: 'returnBlock',
    lineId: 'west',
    consistId: c.id,
  } as const;
  const forward = {
    type: 'forwardBlock',
    lineId: 'east',
    consistId: s.freight!.consistId,
  } as const;
  applyCommand(s, back);
  expect(lineState(s, 'west').block?.kind).toBe('incoming');
  applyCommand(s, forward);
  expect(east().block?.kind).toBe('permission');
  setRoute(s, 'A', 'g1');
  runUntil(
    s,
    () => p.waitReason.includes('Gleis 2') && p.waitReason.includes('belegt'),
    300,
  );
  expect(c.speed).toBe(0);
  const routeId = s.preparedRoutes.find((r) => r.signalId === 'A')!.id;
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'releasePreparedRoute', routeId });
  setRoute(s, 'A', 'g0');
  runUntil(s, () => p.phase === 'boarding');
  expect(locate(s.network, c.path, c.head).edgeId).toBe('g0');
  applyCommand(s, back);
  expect(lineState(s, 'west').block).toBeUndefined();
  applyCommand(s, { type: 'revokeDispatch', consistId });
  runUntil(s, () =>
    east().trains.some((t) => t.consistId === s.freight!.consistId),
  );
  expect(east().offers).toContainEqual({ consistId, granted: false });
  expect(east().block?.kind).toBe('sent');
  applyCommand(s, forward);
  expect(east().block?.kind).toBe('forwarded');
  runUntil(s, () => !east().trains.length);
  releaseUsed(s);
  runUntil(s, () => east().direction === 'neutral', 20);
  expect(east().block).toBeUndefined();
  applyCommand(s, { type: 'grantDispatch', consistId });
  runUntil(s, () => east().trains.some((t) => t.consistId === consistId), 300);
  applyCommand(s, { type: 'revokeDispatch', consistId });
  expect(east().offers).toHaveLength(0);
  expect(east().trains[0].consistId).toBe(consistId);
});
