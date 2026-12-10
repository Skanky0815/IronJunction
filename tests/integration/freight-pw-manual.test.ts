import { grantOffers } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { detectRoute } from '../../src/simulation/detected-routes';
import { validateSave } from '../../src/persistence/save';

function flips(ids: string[]) {
  const combos: string[][] = [[]];
  for (let a = 0; a < ids.length; a++) {
    combos.push([ids[a]]);
    for (let b = a + 1; b < ids.length; b++) {
      combos.push([ids[a], ids[b]]);
      for (let d = b + 1; d < ids.length; d++)
        combos.push([ids[a], ids[b], ids[d]]);
    }
  }
  return combos;
}

function releaseUsed(s: GameState) {
  for (const p of s.preparedRoutes.filter((p) => p.usedBy))
    applyCommand(s, { type: 'releasePreparedRoute', routeId: p.id });
}

function setRoute(s: GameState, signalId: string, edgeId?: string) {
  releaseUsed(s);
  for (const combo of flips(s.network.switches.map((sw) => sw.id))) {
    const t = structuredClone(s);
    for (const id of combo) applyCommand(t, { type: 'switch', switchId: id });
    const found = detectRoute(t, signalId);
    if (!found || (edgeId && found.edgeId !== edgeId)) continue;
    for (const id of combo) applyCommand(s, { type: 'switch', switchId: id });
    applyCommand(s, { type: 'lockDetectedRoute', signalId });
    applyCommand(s, { type: 'signal', signalId, enabled: true });
    return true;
  }
  return false;
}

function enterGl5(s: GameState) {
  for (let i = 0; i < 60000 && !s.freight!.waitReason.includes('Bahnhof'); i++)
    tick(s);
  setRoute(s, 'F', 'g4');
  for (const id of ['SpO', 'F'])
    applyCommand(s, { type: 'signal', signalId: id, enabled: true });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
}

function serve(s: GameState, stop: (s: GameState) => boolean) {
  let last = '';
  for (let i = 0; i < 20 * 1800 && !stop(s); i++) {
    tick(s);
    grantOffers(s);
    if (stop(s)) return;
    const reason = s.freight!.waitReason;
    if (reason === last) continue;
    last = reason;
    if (reason.includes('befahren')) releaseUsed(s);
    const signal = /Wartet vor Signal (\w+)/.exec(reason)?.[1];
    const goal = s.consists.find((c) => c.id === s.freight!.consistId)!.journey
      ?.edgeId;
    if (signal && goal && !setRoute(s, signal, goal)) setRoute(s, signal);
  }
}

it('folgt im manuellen Stellwerk der gestellten Fahrstraße auf ein anderes Umfahrgleis', () => {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'requestFreight' });
  enterGl5(s);
  serve(
    s,
    (s) =>
      s.freight!.phase === 'pwBypass' &&
      s.freight!.waitReason.includes('Signal SpW'),
  );
  expect(s.freight!.pwTurnTracks).toEqual({ holding: 'g1', bypass: 'g0' });
  const p = s.consists[2];
  p.path = [{ edgeId: 'g0', direction: 1 }];
  p.head = 300;
  expect(setRoute(s, 'SpW', 'g3')).toBe(true);
  for (let i = 0; i < 200; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(s.freight!.pwTurnTracks).toEqual({ holding: 'g1', bypass: 'g3' });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  serve(s, (s) => s.freight!.phase === 'pwLeaving');
  expect(s.freight!.phase).toBe('pwLeaving');
  const loco = s.consists.find((c) => c.id === s.freight!.consistId)!;
  expect(loco.vehicleIds).toContain('uebergabe-pw');
});
