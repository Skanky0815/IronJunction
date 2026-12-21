import { passengerStock } from '../../src/simulation/world-fleet';
import { describe, expect, it } from 'vitest';
import { initialWagonFacing } from '../../src/simulation/vehicle-orientation';
import { createWorld, visitingFleet } from '../../src/simulation/world';
import { occupancy, vehiclePoses } from '../../src/simulation/track';
import { configurePassenger } from '../../src/simulation/passenger';
import { enterTraffic } from '../../src/simulation/traffic';
import { validateSave } from '../../src/persistence/save';

describe('persistent mixed wagon orientations', () => {
  it('uses a repeatable seeded choice with both directions', () => {
    const ids = Array.from({ length: 64 }, (_, i) => `wagon-${i}`);
    const directions = ids.map((id) => initialWagonFacing(id, 294691));
    expect(new Set(directions)).toEqual(new Set([1, -1]));
    expect(ids.map((id) => initialWagonFacing(id, 294691))).toEqual(directions);
    expect(ids.map((id) => initialWagonFacing(id, 12345))).not.toEqual(
      directions,
    );
  });

  it('assigns newly created freight and passenger wagons their own direction', () => {
    const state = createWorld();
    const fleet = {
      ...visitingFleet(
        state,
        [
          { classKey: 'omk', brakeCab: false },
          { classKey: 'g', brakeCab: true },
        ],
        2,
      ),
      ...passengerStock(state),
    };
    for (const vehicle of Object.values(fleet)) {
      expect(vehicle.facing).toBe(
        vehicle.kind === 'locomotive'
          ? 1
          : initialWagonFacing(vehicle.id, state.seed),
      );
    }
  });

  it('keeps wagon IDs, positions and occupancy when changing end orientation', () => {
    const state = createWorld();
    const positions = () =>
      vehiclePoses(state).map(({ id, x, y }) => ({ id, x, y }));
    const before = positions(),
      occupied = occupancy(state);
    for (const vehicle of Object.values(state.vehicles)) {
      if (vehicle.kind !== 'locomotive')
        vehicle.facing = vehicle.facing === 1 ? -1 : 1;
    }
    expect(positions()).toEqual(before);
    expect(occupancy(state)).toEqual(occupied);
    const saved = validateSave(structuredClone(state));
    for (const vehicle of Object.values(state.vehicles))
      expect(saved.vehicles[vehicle.id].facing).toBe(vehicle.facing);
  });

  it('does not normalize wagon orientation when a passenger train enters from the line', () => {
    const state = createWorld();
    configurePassenger(state, true, 600);
    const consist = state.consists.find((c) => c.id === 'personenzug')!;
    const wagons = consist.vehicleIds.filter(
      (id) => state.vehicles[id].kind === 'coach',
    );
    wagons.forEach((id, i) => {
      state.vehicles[id].facing = i % 2 === 0 ? -1 : 1;
    });
    const before = wagons.map((id) => state.vehicles[id].facing);
    expect(enterTraffic(state, consist, 'east')).toBe(true);
    expect(wagons.map((id) => state.vehicles[id].facing)).toEqual(before);
  });
});
