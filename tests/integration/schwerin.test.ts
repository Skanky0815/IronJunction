import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { book } from '../../src/simulation/ledger';
import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { validateSave } from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { configurePassenger } from '../../src/simulation/passenger';
import { formationWagons } from '../../src/simulation/passenger-formation';
import { exchangeBaggage } from '../../src/simulation/passenger-baggage';
import { levels } from '../../src/test-levels/levels/schwerin';
import { schwerinModels, schwerinKeys } from '../../src/shared/schwerin';
import {
  hasPlatform,
  mountAlong,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { modeledWagon } from '../../src/rendering/vehicle-catalog';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import { coachDoorDrives } from '../../src/rendering/compartment-coach-motion';
import { expressTrackGangways } from '../../src/rendering/express-coach-track';
it.each(schwerinKeys)(
  'liefert %s mit eigener Nummer und speichert beide Käufe',
  (key) => {
    const s = loadingWorld(),
      model = schwerinModels[key];
    book(s, 'Fracht', 200000, 'Testguthaben');
    expect(offerFor(model)?.suppliers).toEqual(['mecklenburg']);
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const numbers = {
      mffec3: ['486', '484'],
      mffed3i: ['508', '505'],
      mffepw3: ['P 860', 'P 861'],
    };
    expect([s.vehicles['kauf-1'].number, s.vehicles['kauf-2'].number]).toEqual(
      numbers[key],
    );
    expect(validateSave(structuredClone(s))).toEqual(s);
  },
);
for (const level of levels())
  it(level.id + ' verbindet beide Rangiertritte, Achsen und Puffer', () => {
    const s = level.build();
    for (const key of schwerinKeys) {
      const v = s.vehicles[key],
        model = modeledWagon(v)!;
      expect(hasPlatform(s, key)).toBe(true);
      expect(brakeEquipment(v).automaticWeight).toBeGreaterThan(0);
      expect(brakeEquipment(v).handWeight).toBe(key === 'mffec3' ? 10 : 0);
      if (key === 'mffec3')
        expect(vehicleBrakemanParts(v, v.facing).length).toBeGreaterThan(0);
      if (key === 'mffepw3')
        for (const side of [-1, 1])
          expect(model.parts[0].anchors!['loading:0:' + side].x).toBeCloseTo(
            0.75,
          );
      const pivot = { mffec3: 4.25, mffed3i: 3.75, mffepw3: 3.85 }[key];
      expect(axlesOf(v)).toEqual([-pivot, 0, pivot]);
      for (const end of [-1, 1] as const) {
        const a = shunterAnchor(v, end)!;
        expect(
          mountAlong(s, [key], { id: key, index: 0, end, y: 1, side: 1 }),
        ).toBeCloseTo(v.length / 2 - v.facing * a.x);
        expect(model.parts[0].anchors!['couplingTrigger:' + end].x).toBeCloseTo(
          (end * v.length) / 2,
        );
      }
    }
    const d = s.vehicles.mffed3i;
    expect(expressTrackGangways(s, d)).toEqual({});
    s.vehicles.mffec3 = { ...d, id: 'mffec3' };
    expect(Object.keys(expressTrackGangways(s, d))).toHaveLength(1);
  });
it('ordnet 486, 508 und P 860 der Zugvorlage und dem Gepäckdienst zu', () => {
  const s = createWorld();
  configurePassenger(s, true, 900);
  const cars = formationWagons(s, {
    name: 'Schwerin',
    locomotive: 'P 8',
    wagons: ['mffepw3', 'mffec3', 'mffed3i', 'mffec3'],
  });
  expect(cars.map((c) => c.number)).toEqual(['P 860', '486', '508', '484']);
  const van = cars[0];
  expect(van).toMatchObject({ capacity: 6, cargo: 'Gepäck' });
  s.vehicles[van.id] = van;
  van.load = 0;
  exchangeBaggage(s, s.passenger!);
  expect(van.load).toBeGreaterThan(0);
  van.load = 6;
  exchangeBaggage(s, s.passenger!);
  expect(van.load).toBeLessThanOrEqual(6);
  expect(cars.slice(1).every((c) => c.cargo === 'Reisende')).toBe(true);
});
it.each([-1, 1])('öffnet alle sechs Abteiltüren auf Seite %s', (side) => {
  const parts = placedCoachParts(
    'mffec3',
    0,
    13.2,
    coachDoorDrives({ door: 1, wheelAngle: 0, doorSide: side }, 6),
  );
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const door = parts.find((p) => p.id === 'coach:door:' + s + ':' + i)!;
      expect(door.position.z + door.anchors!.class.z).toBeCloseTo(1.85);
      expect(door.angle !== 0).toBe(s === side);
      expect(parts[0].anchors!['boarding:' + i + ':' + s].x).toBeCloseTo(
        door.position.x + 0.34 * 1.1,
      );
    }
});
