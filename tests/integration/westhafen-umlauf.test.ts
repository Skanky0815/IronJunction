import {
  platformDoorOpening,
  coachPlatformDoors,
} from '../../src/rendering/compartment-coach-platform';
import { validateSave } from '../../src/persistence/save';
import { platformBase } from '../../src/rendering/platform-station';
import { it, expect } from 'vitest';
import { westhafen } from '../../src/simulation/westhafen';
import { tick } from '../../src/simulation/engine';
import { locate, vehiclePoses } from '../../src/simulation/track';
import { FIXED_TIMETABLE } from '../../src/simulation/fixed-timetable';

it('P-Züge wenden bei belegtem P4 über U1 und fahren nach Falkenried zurück', () => {
  const s = westhafen();
  s.interlockingMode = 'automatic';
  const [run] = s.scheduledRuns!;
  const p4 = s.consists.find((x) => x.id === 'offene')!;
  p4.path = [{ edgeId: 'p4', direction: 1 }];
  const c = s.consists.find((x) => x.id === run.consistId)!;
  const stock = [...c.vehicleIds].sort();
  const departures: number[] = [],
    numbers: number[] = [];
  const loop = new Set<number>();
  const rapidRun = s.scheduledRuns!.find((r) => r.service === 'rapid')!;
  const rapid = s.consists.find((x) => x.id === rapidRun.consistId)!;
  expect(platformBase(s.network)).toBe(6);
  let checkedDoors = false;
  const stops: string[] = [];
  let stoppedAt = 0;
  const rapidDepartures: number[] = [];
  let parked = '';
  s.time = run.due - 1;
  s.paused = false;
  for (let i = 0; i < 320000 && run.visit < 6; i++) {
    const previous = run.phase;
    const priorRapid = rapidRun.phase;
    tick(s);
    if (priorRapid !== rapidRun.phase && rapidRun.phase === 'boarding') {
      expect(rapid.speed).toBe(0);
      stops.push(locate(s.network, rapid.path, rapid.head).edgeId);
      stoppedAt = s.time;
    }
    if (priorRapid === 'boarding' && rapidRun.phase === 'departing') {
      expect(s.time - stoppedAt).toBeGreaterThanOrEqual(180 - 1e-6);
      expect(s.time).toBeGreaterThanOrEqual(rapidRun.departure);
    }
    if (
      !checkedDoors &&
      run.phase === 'boarding' &&
      run.ready - s.time < 30 &&
      run.ready > s.time
    ) {
      const pose = vehiclePoses(s).find(
        (p) => p.consistId === c.id && s.vehicles[p.id].kind === 'coach',
      )!;
      const doors = coachPlatformDoors(s, pose);
      expect(doors.doorSide).not.toBe(0);
      expect(doors.door).toBe(1);
      expect(platformDoorOpening(validateSave(structuredClone(s)), c.id)).toBe(
        1,
      );
      checkedDoors = true;
    }
    if (c.status === 'Sicherungshalt') throw Error(c.status);
    if (i % 20 === 0 && !c.offstage) {
      const f = locate(s.network, c.path, c.head);
      if (f.edgeId === 'u1') {
        loop.add(run.visit);
        if (c.vehicleIds.length !== 1) throw Error('Wagen auf U1');
      }
      if (run.coachId) {
        const positions = vehiclePoses(s)
          .filter((p) => p.consistId === run.coachId)
          .map((p) => [p.id, p.edgeId, p.distance]);
        parked ||= JSON.stringify(positions);
        if (JSON.stringify(positions) !== parked) throw Error('Wagen bewegt');
      } else parked = '';
    }
    if (
      run.phase === 'departing' &&
      c.speed > 0 &&
      departures.length < run.visit
    )
      departures.push(Math.round(s.time));
    if (priorRapid === 'departing' && rapidRun.phase === 'outbound') {
      expect(rapid.offstage).toBe(rapidRun.exit);
      rapidDepartures.push(rapidRun.actual[rapidRun.slot] - rapidRun.departure);
    }
    if (previous === run.phase) continue;
    if (run.phase === 'unloading') {
      expect(locate(s.network, c.path, c.head).edgeId).toBe('p3');
      numbers.push(c.train!.number);
    }
    if (run.phase === 'departing') {
      expect(platformDoorOpening(s, c.id)).toBe(0);
      expect([...c.vehicleIds].sort()).toEqual(stock);
      expect(c.vehicleIds[0]).toBe('t11-01');
      expect(locate(s.network, c.path, c.head).direction).toBe(1);
      numbers.push(c.train!.number);
    }
    if (run.phase === 'outbound') expect(c.offstage).toBe('branch');
  }
  expect(checkedDoors).toBe(true);
  expect(run.visit).toBe(6);
  expect(loop.size).toBe(5);
  expect(numbers).toEqual([802, 803, 804, 805, 806, 807, 808, 809, 810, 811]);
  const plan = FIXED_TIMETABLE.passenger;
  expect(stops).toEqual(['p1', 'p2']);
  expect(rapidDepartures).toHaveLength(2);
  for (const delay of rapidDepartures) expect(delay).toBeGreaterThanOrEqual(0);
  expect(Object.values(run.actual).map(Math.round)).toEqual(departures);
  expect(departures).toHaveLength(5);
  for (const [i, time] of departures.entries()) {
    const delay = time - (plan.first + (2 * i + 1) * plan.interval);
    expect(delay).toBe(0);
  }
  expect(p4.head).toBe(105);
  expect(
    s
      .scheduledRuns!.filter(
        (x) => !x.counter && x.service !== 'goods' && x.service !== 'special',
      )
      .map((x) => x.visit),
  ).toEqual([6, 2, 3]);
}, 90000);
