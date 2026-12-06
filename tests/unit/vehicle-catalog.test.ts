import { describe, expect, it } from 'vitest';
import type { Vehicle } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { offers, purchasedVehicle } from '../../src/simulation/procurement';
import { VEHICLE_KINDS, vehicleKind } from '../../src/rendering/vehicle-kinds';
import { VEHICLE_CATALOG } from '../../src/rendering/vehicle-catalog';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';

function fleet(): Vehicle[] {
  const bought = offers().flatMap((o) =>
    [false, true].map((brakeCab) => ({
      ...purchasedVehicle({
        id: `p-${o.model}`,
        model: o.model,
        serial: 1,
        time: 0,
        visit: 0,
      }),
      brakeCab,
    })),
  );
  return [...Object.values(createWorld().vehicles), ...bought];
}

describe('Fahrzeugkatalog', () => {
  it('ordnet jedem Fahrzeug genau einen Katalogeintrag zu', () => {
    for (const v of fleet()) {
      const matches = VEHICLE_KINDS.filter(([, is]) => is(v));
      expect(
        matches.map(([kind]) => kind),
        v.model,
      ).toHaveLength(1);
      expect(vehicleKind(v)).toBe(matches[0][0]);
    }
  });

  it('liefert für jeden modellierten Wagen Schluss- und Personalanker aus dem Modell', () => {
    for (const v of fleet()) {
      if (!VEHICLE_CATALOG[vehicleKind(v)!].parts) continue;
      for (const end of [1, -1] as const) {
        expect(vehicleTailAnchors(v, end).evidence, v.model).toBe('model');
        expect(wagonPersonnelAnchor(v, end), v.model).not.toBeNull();
      }
    }
  });
});
