import { expect, it } from 'vitest';
import {
  regionalKeys,
  t3Regions,
  t3Radius,
  regionalNumber,
} from '../../src/shared/t3-regional';
import { level } from '../../src/test-levels/levels/t3-regionen';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offers, purchasedVehicle } from '../../src/simulation/procurement';
import { validateSave } from '../../src/persistence/save';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { audibleLocos } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehiclePoses } from '../../src/simulation/track';
import {
  initialT3Motion,
  t3GameMotion,
} from '../../src/rendering/t3-game-motion';
import { placedT3Parts } from '../../src/rendering/t3-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';

it.each(regionalKeys)(
  'kauft und speichert %s mit getrennten Nummern',
  (key) => {
    const { model, administration, number } = t3Regions[key],
      s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model, administration });
    const [first, second] = s.purchases.map(purchasedVehicle);
    expect(first).toMatchObject({
      model,
      number,
      administration,
      length: 8.3,
      water: 4000,
      fuel: 1000,
      sand: 100,
    });
    expect(
      new Set([first.number, second.number, regionalNumber(key, 1, 'service')])
        .size,
    ).toBe(3);
    expect(offers().find((o) => o.model === model)).toMatchObject({
      suppliers: [administration],
      price: first.purchaseCost,
      upkeep: first.operatingCost,
    });
    expect(
      fleetEntries.some((g) =>
        g.variants.some((v) => v.model === model && v.purchasable),
      ),
    ).toBe(true);
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(regionalKeys)(
  'synchronisiert Achsen, Dampfschläge und Versorgung für %s',
  (key) => {
    const s = level.build(),
      v = s.vehicles[key],
      r = t3Radius(key);
    for (const facing of [1, -1] as const) {
      v.facing = facing;
      const pose = vehiclePoses(s).find((p) => p.id === key)!;
      const heard = audibleLocos(s, cabEars(pose, 0)).find(
        (sound) => sound.id === key,
      );
      expect(heard?.beatsPerTurn).toBe(4);
      expect(heard?.beatMeters).toBeCloseTo((Math.PI * r) / 2);
      expect(axlesOf(v)).toHaveLength(3);
      const moved = { ...v, mileage: v.mileage + (Math.PI * r) / 1000 };
      expect(t3GameMotion(initialT3Motion(v), moved, s).phase).toBeCloseTo(
        -facing * Math.PI,
      );
      const origin = { x: 0, y: 0, angle: facing === 1 ? 0 : Math.PI };
      const parts = placedT3Parts(origin.angle, false, key);
      for (const a of [
        ...waterFillingAnchors(v.model, origin),
        ...coalFillingAnchors(v.model, origin),
      ]) {
        const anchor = assemblyAnchor(parts, 't3', a.id.replace('-', ':'))!;
        expect(anchor.x).toBeCloseTo(a.position.x);
        expect(anchor.y).toBeCloseTo(a.position.y);
      }
    }
  },
);
