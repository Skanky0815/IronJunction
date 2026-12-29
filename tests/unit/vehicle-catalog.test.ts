import { swabianModels } from '../../src/shared/bay-local-spec';
import { describe, expect, it } from 'vitest';
import type { Vehicle } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { offers, purchasedVehicle } from '../../src/simulation/procurement';
import { VEHICLE_KINDS, vehicleKind } from '../../src/rendering/vehicle-kinds';
import { VEHICLE_CATALOG } from '../../src/rendering/vehicle-catalog';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import {
  PLAIN_SCENES,
  WHEELED_SCENES,
} from '../../src/rendering/world-view-wagons';

function fleet(): Vehicle[] {
  const bought = offers().flatMap((o) =>
    [false, true].map((brakeCab) => ({
      ...purchasedVehicle({
        id: `p-${o.model}`,
        model: o.model,
        serial: 1,
        time: 0,
        visit: 0,
        pickup: null,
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

  it('gibt jeder Bauart eine Kartenszene und Wagen mit Speichenrädern die gemeinsame Radphase', () => {
    const wheeled = Object.keys(WHEELED_SCENES);
    const kinds = [...wheeled, ...Object.keys(PLAIN_SCENES)].sort();
    expect(kinds).toEqual(VEHICLE_KINDS.map(([kind]) => kind).sort());
    for (const v of fleet()) {
      const kind = vehicleKind(v)!;
      if (v.kind === 'locomotive') {
        expect(PLAIN_SCENES, v.model).toHaveProperty(kind);
        continue;
      }
      const parts = VEHICLE_CATALOG[kind].parts?.(v) ?? [];
      if (parts.some((p) => p.id.includes('spokes')))
        expect(wheeled, kind).toContain(kind);
    }
  });

  it('setzt Fahrgäste nur über die Sitzplatzliste der Bauart', () => {
    const seated = fleet().filter(
      (v) => VEHICLE_CATALOG[vehicleKind(v)!].seating,
    );
    expect(new Set(seated.map((v) => vehicleKind(v)))).toEqual(
      new Set(['express', 'local', 'cc', 'compartment-coach']),
    );
    for (const v of seated) {
      const seating = VEHICLE_CATALOG[vehicleKind(v)!].seating!;
      const full = { ...v, capacity: 100, load: 100 };
      const empty = { ...full, load: 0 };
      expect(seating.count(empty)).toBe(0);
      expect(seating.parts(empty, 0)).toEqual([]);
      if (v.model === swabianModels.wueGep.name) {
        expect(seating.count(full)).toBe(0);
        expect(seating.parts(full, 0)).toEqual([]);
        continue;
      }
      expect(seating.count(full), v.model).toBeGreaterThan(0);
      expect(seating.parts(full, seating.count(full)).length).toBeGreaterThan(
        0,
      );
    }
  });
});
