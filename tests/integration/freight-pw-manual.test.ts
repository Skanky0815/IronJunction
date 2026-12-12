import { grantOffers } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { releaseUsed, setRoute } from '../helpers/manual-routes';
import { validateSave } from '../../src/persistence/save';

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
    const signal = s.consists.find((c) => c.id === s.freight!.consistId)
      ?.signalWait?.signalId;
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
