import { describe, expect, it } from 'vitest';
import { vehicleNumberLabel } from '../../src/rendering/vehicle-number-label';
import { level } from '../../src/test-levels/levels/wagenauftraege';
import { tickCargo } from '../../src/simulation/cargo';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { releaseUnloadedWagons } from '../../src/simulation/cargo-release';
import { createWorld } from '../../src/simulation/world';
import type { GameState } from '../../src/shared/types';

function label(s: GameState, id: string) {
  return vehicleNumberLabel(
    s,
    s.vehicles[id],
    s.orders.find((o) => o.vehicleId === id),
  );
}

describe('wagon Shift labels', () => {
  it('distinguishes each wagon in one consist using its own order rather than the outbound destination', () => {
    const s = level.build();
    expect(s.consists[0].vehicleIds).toEqual([
      'wagen-04',
      'wagen-05',
      'wagen-06',
    ]);
    expect(s.orders.find((o) => o.vehicleId === 'wagen-04')!.to).toBe(
      'lindenau',
    );
    expect(label(s, 'wagen-04')).toBe('G 41204\n→ Sägewerk');
    expect(label(s, 'wagen-05')).toBe('G 41205\nBereit zur Übergabe');
    expect(label(s, 'wagen-06')).toBe('G 41206');
  });

  it('updates from the real loading completion without selecting the wagon again', () => {
    const s = level.build();
    const vehicles = [...s.consists[0].vehicleIds];
    tickCargo(s, 8);
    expect(label(s, 'wagen-04')).toBe('G 41204\nBereit zur Übergabe');
    expect(label(s, 'wagen-06')).toBe('G 41206');
    expect(s.consists[0].vehicleIds).toEqual(vehicles);
  });

  it.each(['pending', 'working'] as const)(
    'retains the local loading destination for an empty %s wagon',
    (phase) => {
      const s = level.build();
      const o = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
      o.phase = phase;
      s.vehicles[o.vehicleId].load = 0;
      expect(label(s, o.vehicleId)).toBe('G 41204\n→ Sägewerk');
    },
  );

  it('reflects a changed assignment and drops an already collected order', () => {
    const s = level.build();
    const o = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
    o.site = 'goodsShed';
    expect(label(s, o.vehicleId)).toBe('G 41204\n→ Güterschuppen');
    o.phase = 'collected';
    expect(label(s, o.vehicleId)).toBe('G 41204');
  });

  it('does not infer transfer readiness from a load, a destination string or a foreign order', () => {
    const s = level.build();
    const v = s.vehicles['wagen-06'];
    v.destination = 'Lindenau · Übergabe';
    for (const load of [0, v.capacity]) {
      v.load = load;
      expect(vehicleNumberLabel(s, v)).toBe('G 41206');
      expect(vehicleNumberLabel(s, v, s.orders[0])).toBe('G 41206');
    }
    const locomotive = createWorld().vehicles['lok-01'];
    expect(
      vehicleNumberLabel(s, locomotive, {
        ...s.orders[0],
        vehicleId: locomotive.id,
      }),
    ).toBe(locomotive.number);
  });

  it('removes the hint when completed unloading releases the wagon for a new assignment', () => {
    const s = cargoDoorState();
    const o = s.orders.find((o) => o.operation === 'unload')!;
    expect(label(s, o.vehicleId)).toContain('→ Sägewerk');
    tickCargo(s, o.duration);
    expect(label(s, o.vehicleId)).toBe(s.vehicles[o.vehicleId].number);
    releaseUnloadedWagons(s);
    expect(label(s, o.vehicleId)).toBe(s.vehicles[o.vehicleId].number);
  });
});
