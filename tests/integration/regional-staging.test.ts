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
    'fromDepot',
  );
});

it.each(services)(
  'holt die Wagen für P $number aus $siding und setzt am Bahnsteig um',
  ({ number, siding }) => {
    const s = startRegion('westhafen');
    const r = s.scheduledRuns!.find((x) => x.number === number)!;
    const c = consistWith(s, r.consistId)!;
    const cars = s.consists.find((x) => x.id === r.coachId)!;
    const ids = [...cars.vehicleIds];
    s.time = r.due;
    s.scheduledRuns = [r];
    s.paused = false;
    s.interlockingMode = 'automatic';
    const at = (edge: string) =>
      locate(s.network, c.path, c.head).edgeId === edge;
    for (const edge of ['g3', 'p5m', 'p4', siding]) {
      expect(
        runFor(s, () => at(edge), 8),
        r.waitReason || c.status,
      ).toBe(true);
      expect(tracks(s, cars.id)).toEqual([siding]);
    }
    expect(
      runFor(s, () => r.phase === 'providing', 3),
      r.waitReason || c.status,
    ).toBe(true);
    expect(c.vehicleIds).toEqual([...ids, r.consistId]);
    expect(c.movementMode).toBe('shunt');
    expect(
      runFor(s, () => at('u1'), 6),
      r.waitReason || c.status,
    ).toBe(true);
    expect(
      runFor(s, () => r.phase === 'boarding', 5),
      r.waitReason || c.status,
    ).toBe(true);
    expect(tracks(s, c.id)).toEqual(['p4']);
    expect(c.vehicleIds).toEqual([r.consistId, ...ids]);
    expect(c.movementMode).toBe('train');
    expect(s.network.switches.find((sw) => sw.nodeId === 'sb')?.active).toBe(
      'b1',
    );
  },
);

it('wartet bei belegtem G3 auf einen freien Fahrweg, die Wagen bleiben in R3', () => {
  const s = startRegion('westhafen');
  const r = s.scheduledRuns!.find((x) => x.number === 805)!;
  const other = consistWith(s, 'hafen-t16')!;
  other.path = [{ edgeId: 'g3', direction: 1 }];
  other.head = 120;
  s.paused = false;
  s.interlockingMode = 'automatic';
  expect(
    runFor(s, () => r.waitReason.includes('G3'), 5),
    r.waitReason,
  ).toBe(true);
  expect(tracks(s, r.coachId!)).toEqual(['r3']);
  expect(tracks(s, r.consistId)).toEqual(['shed']);
});

it.each(services)(
  'stellt nach dem letzten Umlauf von P $number die Wagen auf $siding ab und fährt allein nach $home',
  ({ number, siding, home }) => {
    const s = startRegion('westhafen');
    const first = s.scheduledRuns!.find((x) => x.number === number)!;
    const last = regionDay(s, first).at(-1)!;
    expect(last.terminates).toBe(true);
    const c = consistWith(s, last.consistId)!;
    const cars = s.consists.find((x) => x.id === first.coachId)!;
    const ids = [...cars.vehicleIds];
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
    expect(
      runFor(s, () => last.phase === 'toDepot', 6),
      last.waitReason || c.status,
    ).toBe(true);
    expect(tracks(s, last.coachId!)).toEqual([siding]);
    expect(c.vehicleIds).toEqual([c.id]);
    expect(
      runFor(s, () => last.phase === 'stabled', 20),
      last.waitReason || c.status,
    ).toBe(true);
    expect(tracks(s, c.id)).toEqual([home]);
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
