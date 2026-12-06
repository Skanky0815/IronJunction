import { describe, expect, it } from 'vitest';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';
import { vehiclePoses } from '../../src/simulation/track';
import { PASSENGER_DWELL } from '../../src/simulation/passenger';
import {
  coachPlatformDoors,
  COACH_DOOR_SECONDS,
  platformDoorOpening,
} from '../../src/rendering/compartment-coach-platform';

describe('Abteiltüren am Bahnsteig', () => {
  it('opens toward the same platform for coaches facing either way', () => {
    const s = compartmentCoachGameSetup();
    const poses = vehiclePoses(s).filter(
      (p) => p.id.startsWith('personenwagen') && !p.offstage,
    );
    expect(poses).toHaveLength(4);
    expect(new Set(poses.map((p) => Math.cos(p.angle) > 0)).size).toBe(2);
    for (const pose of poses) {
      const doors = coachPlatformDoors(s, pose);
      expect(doors.door).toBe(1);
      expect(doors.doorSide * Math.cos(pose.angle)).toBeCloseTo(-1);
    }
  });

  it('opens after arrival, stays open through the whole stop and closes during the departure hold', () => {
    const s = compartmentCoachGameSetup();
    const pose = vehiclePoses(s).find((p) => p.id === 'personenwagen-1')!;
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    for (const [remaining, expected] of [
      [PASSENGER_DWELL, 0],
      [PASSENGER_DWELL - COACH_DOOR_SECONDS / 2, 0.5],
      [PASSENGER_DWELL - COACH_DOOR_SECONDS, 1],
      [COACH_DOOR_SECONDS / 2, 1],
      [0, 1],
    ]) {
      s.passenger!.dwellRemaining = remaining;
      expect(coachPlatformDoors(s, pose).door).toBeCloseTo(expected);
    }
    s.passenger!.phase = 'departing';
    expect(coachPlatformDoors(s, pose).door).toBe(1);
    c.doorHold = s.time + COACH_DOOR_SECONDS / 2;
    expect(coachPlatformDoors(s, pose).door).toBeCloseTo(0.5);
    c.doorHold = s.time;
    expect(coachPlatformDoors(s, pose).door).toBe(0);
    expect(platformDoorOpening(s, c.id)).toBe(0);
  });

  it('keeps doors closed for a signal stop, shunting, movement and a location without a platform', () => {
    const s = compartmentCoachGameSetup();
    const pose = vehiclePoses(s).find((p) => p.id === 'personenwagen-1')!;
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    s.passenger!.phase = 'atSignal';
    expect(coachPlatformDoors(s, pose).door).toBe(0);
    s.passenger!.phase = 'boarding';
    c.movementMode = 'shunt';
    expect(coachPlatformDoors(s, pose).door).toBe(0);
    c.movementMode = 'train';
    c.speed = 0.1;
    expect(coachPlatformDoors(s, pose).door).toBe(0);
    c.speed = 0;
    expect(coachPlatformDoors(s, { ...pose, y: pose.y + 8 }).door).toBe(0);
    expect(coachPlatformDoors(s, { ...pose, x: 100 }).door).toBe(0);
    expect(coachPlatformDoors(s, { ...pose, offstage: true }).door).toBe(0);
  });
});
