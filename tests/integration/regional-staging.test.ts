import { preparedPassenger } from '../helpers/passenger-preparation';
import { automaticConsist } from '../../src/simulation/freight';
import { splitNow } from '../../src/simulation/engine-coupling';
import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { engineFree, consistWith } from '../../src/simulation/line-engine-plan';
import { startRegion } from '../../src/simulation/region-start';
import { regionDay } from '../../src/simulation/region-slots';
import { resetScheduledRuns } from '../../src/simulation/scheduled-plan';
import { DAY } from '../../src/simulation/service-day';
import { locate, occupancy } from '../../src/simulation/track';
import { districtReturnPreview } from '../../src/test-levels/levels/region-uebergabe';
import { lineJob, runFor } from '../helpers/distribution-yard';

const load = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
const tracks = (s: GameState, id: string) => [
  ...new Set(
    occupancy(s)
      .filter((p) => p.consistId === id)
      .map((p) => p.edgeId),
  ),
];
const services = [
  { number: 805, siding: 'r3', minutes: 0, home: 'stall5', count: 7 },
  { number: 803, siding: 'r2', minutes: 28, home: 'bwA2', count: 5 },
];

it('verteilt die Zugloks auf das Bw und nur die Personenwagen auf die beiden Reinigungsgleise', () => {
  const s = load(startRegion('westhafen'));
  for (const { number, siding, minutes, home, count } of services) {
    const r = s.scheduledRuns!.find((x) => x.number === number)!;
    expect(r.due).toBe(s.time + minutes * 60);
    expect(r.departure).toBe(r.due + 1680);
    expect(tracks(s, r.consistId)).toEqual([home]);
    expect(consistWith(s, r.consistId)!.vehicleIds).toEqual([r.consistId]);
    expect(tracks(s, r.coachId!)).toEqual([siding]);
    const cars = s.consists.find((c) => c.id === r.coachId)!.vehicleIds;
    expect(cars).toHaveLength(count);
    expect(cars.every((id) => s.vehicles[id].kind === 'coach')).toBe(true);
  }
  s.paused = false;
  tick(s);
  expect(load(s).scheduledRuns!.find((x) => x.number === 805)?.phase).toBe(
    'preparing',
  );
});

it.each(services)(
  'lässt P $number auch bei automatischem Stellwerk bis zum Rangierauftrag stehen',
  ({ number, home, siding }) => {
    const s = startRegion('westhafen');
    s.interlockingMode = 'automatic';
    const r = s.scheduledRuns!.find((x) => x.number === number)!;
    const c = consistWith(s, r.consistId)!;
    expect(automaticConsist(s, c)).toBe(false);
    s.time = r.due;
    s.paused = false;
    tick(s);
    expect(r.phase).toBe('preparing');
    expect(c.target).toBeNull();
    expect(c.journey).toBeUndefined();
    expect(tracks(s, c.id)).toEqual([home]);
    expect(tracks(s, r.coachId!)).toEqual([siding]);
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.path[0].direction).toBe(-1);
  },
);

it.each(services)(
  'wartet nach dem letzten Umlauf von P $number auf die Abstellung durch den Spieler',
  ({ number, siding, home }) => {
    const s = startRegion('westhafen');
    const first = s.scheduledRuns!.find((x) => x.number === number)!;
    const last = regionDay(s, first).at(-1)!;
    expect(last.terminates).toBe(true);
    const c = consistWith(s, last.consistId)!;
    const cars = s.consists.find((x) => x.id === first.coachId)!;
    const ids = [...cars.vehicleIds];
    const stand = { path: c.path, head: c.head };
    s.consists = s.consists.filter((x) => x !== cars);
    s.scheduledRuns = [last];
    last.phase = 'unloading';
    c.path = [{ edgeId: last.track, direction: -1 }];
    c.head = s.network.edges[last.track].geometry.length - 30;
    c.train = { category: 'P', number: last.number };
    c.vehicleIds = [c.id, ...ids.toReversed()];
    c.movementMode = 'train';
    s.paused = false;
    s.interlockingMode = 'automatic';
    tick(s);
    expect(last.phase).toBe('preparing');
    expect(automaticConsist(s, c)).toBe(false);
    expect(c.target).toBeNull();
    splitNow(s, c, 1);
    const group = s.consists.find((x) => x.id === last.coachId)!;
    group.path = cars.path;
    group.head = cars.head;
    Object.assign(c, stand);
    applyCommand(s, { type: 'readyPassenger', consistId: c.id });
    expect(last.phase).toBe('stabled');
    const head = c.head;
    const parked = last.coachId;
    tick(s);
    expect(last.waitReason).toBe('');
    s.time += DAY;
    resetScheduledRuns(s);
    expect(last.phase).toBe('scheduled');
    expect(last.number).toBe(number);
    expect(last.coachId).toBe(parked);
    expect(c.head).toBe(head);
    expect(tracks(s, parked!)).toEqual([siding]);
    expect(tracks(s, c.id)).toEqual([home]);
    expect(
      s.consists.find((x) => x.id === parked)!.vehicleIds.toSorted(),
    ).toEqual(ids.toSorted());
  },
);

it('holt die gewählte G 8 über die Bühne und sperrt die Gruppe für weitere Streckenloks', () => {
  const s = districtReturnPreview(false);
  const fleet = s.transfers.lineEngines!;
  for (const [i, stall] of [3, 1, 2, 4].entries()) {
    const id = fleet.engines[i].locomotiveId;
    expect(tracks(s, id)).toEqual(['stall' + stall]);
    expect(engineFree(s, id)).toBe(true);
  }
  const locomotiveId = 'streckenlok-2';
  const vehicleId = s.consists.find((c) => c.id === 'rueckfahrt')!
    .vehicleIds[0];
  const cmd = {
    type: 'handToLineEngine' as const,
    locomotiveId,
    vehicleId,
    neighbourId: 'grossstadt',
  };
  applyCommand(s, cmd);
  applyCommand(s, { ...cmd, locomotiveId: 'streckenlok' });
  expect(fleet.jobs).toHaveLength(1);
  expect(lineJob(s)).toMatchObject({ locomotiveId, phase: 'leavingShed' });
  expect(engineFree(s, locomotiveId)).toBe(false);
  expect(engineFree(s, 'streckenlok')).toBe(true);
  const c = consistWith(s, locomotiveId)!;
  s.paused = false;
  s.interlockingMode = 'automatic';
  expect(
    runFor(
      s,
      () =>
        locate(s.network, c.path, c.head).edgeId === 'table' &&
        s.turntable!.angle !== s.turntable!.target,
      4,
    ),
    lineJob(s)?.waitReason,
  ).toBe(true);
  const restored = load(s);
  restored.paused = false;
  expect(
    runFor(restored, () => lineJob(restored)?.phase === 'brakeTest', 15),
    lineJob(restored)?.waitReason,
  ).toBe(true);
  expect(consistWith(restored, vehicleId)?.vehicleIds).toContain(locomotiveId);
  expect(tracks(restored, 'streckenlok')).toEqual(['stall3']);
});

it.each(services)(
  'übernimmt P $number erst nach der Meldung und wartet auf die Abfahrtszeit',
  ({ number, count }) => {
    const { s, c, r } = preparedPassenger(number);
    const consistId = c.id;
    expect(c.vehicleIds).toHaveLength(count + 1);
    expect(r.coachId).toBeUndefined();
    expect(automaticConsist(s, c)).toBe(false);
    s.interlockingMode = 'automatic';
    s.paused = false;
    tick(s);
    expect(r.phase).toBe('preparing');
    const restored = load(s);
    applyCommand(restored, { type: 'readyPassenger', consistId });
    const train = consistWith(restored, consistId)!;
    expect(automaticConsist(restored, train)).toBe(true);
    expect(train.train).toEqual({ category: 'P', number });
    restored.paused = false;
    restored.time = r.departure - 10;
    tick(restored);
    expect(
      restored.scheduledRuns!.find((x) => x.consistId === consistId)?.phase,
    ).toBe('boarding');
    expect(train.speed).toBe(0);
  },
);

it('behält beim Umsetzen die Zuglok und sperrt die Meldung am falschen Ende', () => {
  const { s, c, r } = preparedPassenger(805);
  const consistId = c.id;
  const ready = { type: 'readyPassenger', consistId } as const;
  applyCommand(s, { type: 'split', consistId, after: 2 });
  expect(c.uncoupling).toBeUndefined();
  expect(c.vehicleIds).toHaveLength(8);
  c.path[0].direction = -1;
  applyCommand(s, ready);
  expect(r.phase).toBe('preparing');
  applyCommand(s, { type: 'reverse', consistId });
  splitNow(s, c, 7);
  expect(consistWith(s, consistId)?.id).toBe(consistId);
  expect(s.consists.find((x) => x.id === r.coachId)?.vehicleIds).toHaveLength(
    7,
  );
  applyCommand(s, ready);
  expect(r.phase).toBe('preparing');
  expect(load(s).scheduledRuns!.find((x) => x.number === 805)?.coachId).toBe(
    r.coachId,
  );
});

it('wartet bei der Wende auf das Umsetzen und übernimmt die Rückfahrnummer', () => {
  const { s, c, r } = preparedPassenger(803);
  const next = regionDay(s, r).find((x) => x.returnNumber)!;
  s.scheduledRuns = [next];
  next.phase = 'unloading';
  c.path = [{ edgeId: next.track, direction: -1 }];
  c.head = s.network.edges[next.track].geometry.length - 35;
  c.train = { category: 'P', number: next.number };
  c.movementMode = 'train';
  s.paused = false;
  tick(s);
  expect(next.phase).toBe('preparing');
  expect(c.movementMode).toBe('shunt');
  const ready = { type: 'readyPassenger', consistId: c.id } as const;
  applyCommand(s, ready);
  expect(next.phase).toBe('preparing');
  c.vehicleIds.reverse();
  applyCommand(s, ready);
  expect(next.phase).toBe('boarding');
  expect(c.train?.number).toBe(next.returnNumber);
  expect(c.vehicleIds[0]).toBe(c.id);
});

it.each(services)(
  'beendet P $number nur mit abgestellten Wagen und Zuglok am eigenen Stand',
  ({ number }) => {
    const s = startRegion('westhafen');
    const r = s.scheduledRuns!.find((x) => x.number === number)!;
    const last = regionDay(s, r).at(-1)!;
    const c = consistWith(s, r.consistId)!;
    last.phase = 'preparing';
    last.coachId = r.coachId;
    s.scheduledRuns = [last];
    const home = c.path;
    const ready = { type: 'readyPassenger', consistId: c.id } as const;
    c.path = [{ edgeId: r.track, direction: 1 }];
    applyCommand(s, ready);
    expect(last.phase).toBe('preparing');
    c.path = home;
    applyCommand(s, ready);
    expect(last.phase).toBe('stabled');
  },
);

it.each(['manual', 'automatic'] as const)(
  'überlässt den Lokumlauf in Falkenried dem Spieler (%s)',
  (mode) => {
    const s = startRegion('falkenried');
    s.interlockingMode = mode;
    const r = s.scheduledRuns!.find((x) => x.number === 1202)!;
    const c = consistWith(s, r.consistId)!;
    delete c.offstage;
    c.train = { category: 'P', number: r.number };
    c.path = [{ edgeId: r.track, direction: -1 }];
    c.head = s.network.edges[r.track].geometry.length - 160;
    r.phase = 'unloading';
    s.paused = false;
    tick(s);
    expect(r.phase).toBe('preparing');
    expect(c.target).toBeNull();
    expect(automaticConsist(s, c)).toBe(false);
    c.vehicleIds.reverse();
    applyCommand(s, { type: 'readyPassenger', consistId: c.id });
    expect(c.train?.number).toBe(1203);
    expect(r.phase).toBe('boarding');
  },
);
