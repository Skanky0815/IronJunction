import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { lineOfPortal } from '../../src/simulation/virtual-line-dispatch';
import { freightYardTrack } from '../../src/simulation/neighbour-yard';
import { serviceHold } from '../../src/simulation/service-dispatch';
import { arrivedNow } from '../helpers/line-arrival';
import { validateSave } from '../../src/persistence/save';

function stage(side: 'east' | 'west') {
  const s = loadingWorld();
  parkShunterInShed(s);
  const east = side === 'east';
  if (east) configurePassenger(s, true, 1800);
  else configureThrough(s, 'rapid', true, 1800);
  const run = east ? s.passenger! : s.rapid!;
  run.direction = east ? 'eastbound' : 'westbound';
  run.phase = east ? 'departing' : 'passing';
  const c = s.consists.find((c) => c.id === run.consistId)!;
  delete c.offstage;
  c.movementMode = 'train';
  c.path = [{ edgeId: 'g1', direction: east ? 1 : -1 }];
  c.head = 350;
  const request = {
    type: 'offerService' as const,
    consistId: c.id,
    lineId: side,
    visit: run.visit,
  };
  return { s, c, request };
}

it.each([
  ['west', 'Q2', 'Sp2w'],
  ['east', 'P2', 'Sp2o'],
] as const)(
  'wartet trotz freier Ausfahrt nach %s auf die eigene Zusage',
  (side, main, ground) => {
    const { s, c, request } = stage(side);
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: side,
      direction: 'outbound',
    });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: main });
    for (const signalId of [ground, main])
      applyCommand(s, { type: 'signal', signalId, enabled: true });
    expect(s.preparedRoutes.length, s.events.at(-1)?.message).toBe(1);
    for (let i = 0; i < 3500; i++) tick(s);
    expect(c.speed, c.status).toBe(0);
    expect(c.signalWait?.signalId, c.status).toBe(main);
    expect(lineOfPortal(s, side).accepted).toEqual([]);
    applyCommand(s, request);
    expect(lineOfPortal(s, side).accepted).toEqual([c.id]);
    for (let i = 0; i < 9000 && !c.offstage; i++) tick(s);
    expect(c.offstage, c.status).toBe(side);
  },
);

it('speichert offene Anfragen und vergibt den letzten Platz nur einmal', () => {
  const s = loadingWorld();
  parkShunterInShed(s);
  configureThrough(s, 'rapid', true, 1800);
  const run = s.rapid!;
  arrivedNow(s, 'rapid');
  for (let i = 0; i < 200; i++) tick(s);
  const side = run.direction === 'westbound' ? 'west' : 'east';
  const line = lineOfPortal(s, side);
  const reserved = freightYardTrack(
    s,
    side === 'west' ? 'westhafen' : 'lindenau',
  )
    ? 1
    : 0;
  line.arrivals = Array.from({ length: 3 - reserved }, (_, i) => ({
    label: 'P ' + (i + 1),
    until: s.time + (i + 1) * 2,
  }));
  const request = {
    type: 'offerService' as const,
    lineId: side,
    consistId: run.consistId,
    visit: run.visit,
  };
  applyCommand(s, request);
  applyCommand(s, request);
  expect(line.requests, s.events.at(-1)?.message).toEqual([run.consistId]);
  expect(serviceHold(s, line, run.consistId)).toContain('belegt');
  const loaded = validateSave(structuredClone(s));
  for (let i = 0; i < 60; i++) tick(loaded);
  const result = lineOfPortal(loaded, side);
  expect(result.requests).toEqual([]);
  expect(result.accepted).toEqual([run.consistId]);
  expect(serviceHold(loaded, result, run.consistId)).toContain(
    'Ausfahrterlaubnis',
  );
});

it('reserviert den letzten Platz nur für den angebotenen Zug', () => {
  const { s, c, request } = stage('west');
  configurePassenger(s, true, 1800);
  const p = s.passenger!;
  p.direction = 'westbound';
  const other = s.consists.find((x) => x.id === p.consistId)!;
  delete other.offstage;
  other.path = [{ edgeId: 'g0', direction: -1 }];
  other.head = 320;
  const line = lineOfPortal(s, 'west');
  line.arrivals = [1, 2].map((n) => ({
    label: 'P ' + n,
    until: s.time + n * 2,
  }));
  applyCommand(s, request);
  expect(serviceHold(s, line, other.id)).toContain('anfragen');
  applyCommand(s, { ...request, consistId: other.id, visit: p.visit });
  expect(line.accepted).toEqual([c.id]);
  expect(line.requests).toEqual([other.id]);
});
