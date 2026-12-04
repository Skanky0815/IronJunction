import { describe, expect, it } from 'vitest';
import {
  crossingWait,
  nextCrossingDue,
  recordCrossingPartner,
} from '../../src/simulation/passenger-crossings';
import { passengerCrossingGameSetup } from '../../src/review/passenger-crossing-game-setup';
import { validateSave } from '../../src/persistence/save';
import { coachPlatformDoors } from '../../src/rendering/compartment-coach-platform';
import { vehiclePoses } from '../../src/simulation/track';

describe('Zwei tägliche Personenzugkreuzungen', () => {
  it('schedules exactly two counter trains per day with the next slot after midnight', () => {
    let due = nextCrossingDue(8 * 3600);
    const times = [];
    for (let i = 0; i < 6; i++) {
      times.push(due);
      due = nextCrossingDue(due);
    }
    expect(times).toEqual([36900, 58500, 123300, 144900, 209700, 231300]);
  });

  it('remembers the awaited arrival even after the partner has departed', () => {
    const s = passengerCrossingGameSetup();
    const p = s.passenger!,
      other = s.counterPassenger!;
    p.nextDue = 36900;
    other.phase = 'scheduled';
    other.stops = 0;
    other.visit = 0;
    other.enabled = true;
    recordCrossingPartner(s, p);
    expect(crossingWait(s, p)).toBe(true);
    other.visit = 1;
    other.stops = 1;
    expect(crossingWait(s, p)).toBe(false);
    p.nextDue = 38700;
    recordCrossingPartner(s, p);
    expect(p.crossingPartnerVisit).toBeUndefined();
  });

  it('saves two disjoint fleets at one island platform and opens only toward its centre', () => {
    const s = passengerCrossingGameSetup();
    expect(validateSave(s)).toEqual(s);
    const trains = s.consists.filter((c) => c.id.startsWith('personenzug'));
    expect(new Set(trains.flatMap((c) => c.vehicleIds)).size).toBe(12);
    for (const pose of vehiclePoses(s).filter((p) =>
      p.id.startsWith('personenwagen'),
    )) {
      const doors = coachPlatformDoors(s, pose);
      expect(doors.door).toBe(1);
      expect(Math.sign(doors.doorSide * Math.cos(pose.angle))).toBe(
        Math.sign(354 - pose.y),
      );
    }
    const damaged = structuredClone(s);
    damaged.counterPassenger!.locomotiveId = damaged.passenger!.locomotiveId;
    expect(() => validateSave(damaged)).toThrow();
  });
});
