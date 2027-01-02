import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { expect, it } from 'vitest';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { book } from '../../src/simulation/ledger';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import {
  regionalExpressKeys,
  regionalExpress as badExpress,
} from '../../src/shared/bad-express';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { placedExpressCoach } from '../../src/rendering/express-coach-model';
import {
  expressAnchors,
  expressSeatSlots,
} from '../../src/rendering/express-coach-anchors';

it.each(regionalExpressKeys)(
  'offers %s with consecutive numbers, crew and four sound axles',
  (key) => {
    const s = loadingWorld();
    book(s, 'Fracht', 200000, 'Testguthaben');
    const c = wagonClasses.find((c) => c.key === key)!;
    const el = key.startsWith('el');
    expect(offerFor(c.model)?.suppliers).toEqual([
      key === 'oldABC' ? 'oldenburg' : el ? 'elsass' : 'baden',
    ]);
    expect(
      fleetEntries.some((e) => e.variants.some((v) => v.model === c.model)),
    ).toBe(true);
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model: c.model });
    const cars = s.purchases.map((p) => purchasedVehicle(p));
    expect(cars.map(vehicleKind)).toEqual(['express', 'express']);
    expect(cars.map((v) => v.number)).toEqual(
      [0, 1].map(
        (i) => (el ? '' : c.mark + ' ') + (Number(badExpress[key].number) + i),
      ),
    );
    expect(vehicleBrakemanParts(cars[0]!, 1).length).toBeGreaterThan(0);
    expect(brakeEquipment(cars[0]!).handWeight).toBe(10);
    expect(axlesOf(cars[0]!)).toHaveLength(4);
    expect(validateSave(structuredClone(s))).toEqual(s);
    expect(expressSeatSlots(key)).toHaveLength(
      key === 'badPw06' || key === 'elPp04'
        ? 0
        : key === 'oldABC'
          ? 52
          : key === 'badC07'
            ? 64
            : 38,
    );
    for (const end of [-1, 1])
      expect(expressAnchors(key)['shunter:' + end]).toBeDefined();
    expect(
      placedExpressCoach(key).some((p) => p.id === 'express:hand-brake'),
    ).toBe(true);
  },
);
it.each(['badPw06', 'elPp04'] as const)(
  'opens both %s baggage doors towards the middle on the platform side only',
  (key) => {
    const doors = (open: number) => placedExpressCoach(key, 0, [0, 0], open, 1);
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const x = (open: number) =>
          doors(open).find((p) => p.id === 'express:cargo:' + side + ':' + end)!
            .position.x;
        expect(x(1) - x(0)).toBeCloseTo(side === 1 ? -end * 1.44 : 0);
      }
  },
);
