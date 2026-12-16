import { describe, expect, it } from 'vitest';
import {
  createGame,
  FIXED_TIMETABLE,
} from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  consistLength,
  occupancy,
  vehiclePoses,
} from '../../src/simulation/track';
import { offstageAt } from '../../src/simulation/portals';
import { sidingFits } from '../../src/simulation/overtaking';
import {
  exitGoal,
  OVERTAKING_TRACKS,
} from '../../src/simulation/through-routes';
import { trainTailPlacements } from '../../src/rendering/train-tail-placement';
import { dgGameSetup } from '../../src/review/dg-game-setup';
import { validateSave } from '../../src/persistence/save';
import { EXPRESS_GOODS_WAGON } from '../../src/simulation/express-goods';
import { runUntil } from '../helpers/scenario';

describe('langer planmäßiger Durchgangsgüterzug', () => {
  it('fits 20 finished wagons with the Pwg behind the tender into every intended holding track and both exit zones', () => {
    const s = createGame();
    const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
    const length = consistLength(s, c);
    expect(c.vehicleIds).toHaveLength(21);
    expect(length).toBeCloseTo(208.09, 6);
    expect(c.vehicleIds[1]).toBe('dg-wagen-1');
    expect(s.vehicles['dg-wagen-1'].facing).toBe(-1);
    for (const edge of OVERTAKING_TRACKS)
      expect(sidingFits(s, edge, length)).toBe(true);
    for (const portal of s.network.portals) {
      const stop = exitGoal(
        s,
        'goods',
        portal.id === 'west' ? 'westbound' : 'eastbound',
      );
      const usable =
        portal.zone - Math.abs(portal.position.distance - stop.distance);
      expect(length).toBeLessThanOrEqual(usable);
      expect(length + 8.8).toBeGreaterThan(usable);
      Object.assign(c, offstageAt(portal, length));
      expect(c.head).toBeGreaterThanOrEqual(length);
      const poses = vehiclePoses(s).filter((p) => p.consistId === c.id);
      expect(new Set(poses.map((p) => p.distance)).size).toBe(
        c.vehicleIds.length,
      );
      expect(validateSave(s)).toEqual(s);
    }
  });

  it.each([false, true])(
    'keeps the train end on the final wagon and resumes the shared controller in direction %s',
    (eastbound) => {
      const s = dgGameSetup(eastbound);
      const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
      expect(s.vehicles[c.vehicleIds[0]].model).toBe(
        eastbound ? 'Preußische G 10' : 'Preußische G 8.1',
      );
      expect(consistLength(s, c)).toBeLessThanOrEqual(210);
      const ids = [...c.vehicleIds];
      expect(
        trainTailPlacements(s).find((t) => t.consistId === c.id)?.vehicleId,
      ).toBe(ids.at(-1));
      expect(validateSave(s)).toEqual(s);
      s.paused = false;
      runUntil(s, (s) => s.goods!.completedVisits === 1, 40000);
      expect(c.vehicleIds).toEqual(ids);
      expect(s.reservations.some((r) => r.consistId === c.id)).toBe(false);
      expect(validateSave(s)).toEqual(s);
    },
  );

  it('runs the regular fixed-timetable Dg alongside passenger traffic without losing rear protection', () => {
    const s = createGame();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    expect(s.goods!.nextDue).toBe(FIXED_TIMETABLE.goods.first);
    const ids = Object.keys(s.vehicles).sort();
    let monitored = 0;
    for (
      let i = 0;
      i < 140 * 60 * 20 &&
      (s.goods!.completedVisits < 1 || s.passenger!.completedVisits < 2);
      i++
    ) {
      tick(s);
      if (i % 200) continue;
      const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
      const r = s.reservations.find((r) => r.consistId === c.id && !r.released);
      if (c.target === null || !r) continue;
      const rear = occupancy(s).filter(
        (p) => p.vehicleId === c.vehicleIds.at(-1),
      );
      for (const p of rear)
        expect(
          r.sections.some(
            (q) =>
              q.edgeId === p.edgeId &&
              q.low <= p.low + 1e-6 &&
              q.high >= p.high - 1e-6,
          ),
        ).toBe(true);
      monitored++;
    }
    expect(monitored).toBeGreaterThan(0);
    expect(s.goods!.completedVisits).toBeGreaterThanOrEqual(1);
    expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(2);
    expect(
      Object.keys(s.vehicles)
        .filter((id) => id !== EXPRESS_GOODS_WAGON)
        .sort(),
    ).toEqual(ids);
    expect(validateSave(s)).toEqual(s);
  }, 60000);
});
