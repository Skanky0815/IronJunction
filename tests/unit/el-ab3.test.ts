import { expect, it } from 'vitest';
import { elAb3Keys, elAb3 } from '../../src/shared/coach-templates';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { coachLegends } from '../../src/rendering/compartment-coach-lettering';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { catalogCards } from '../../src/ui/catalog/catalog-groups';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { fleetEntries } from '../../src/site/landing/fleet-data';
it('führt E.L. AB3 mit zwei Varianten und getrennten Nummern', () => {
  const card = catalogCards(wagonEntries(), 'elsass').find(
    (c) => c.title === 'AB3',
  )!;
  expect(card.members).toHaveLength(2);
  const numbers = new Set<string>();
  for (const key of elAb3Keys) {
    const spec = elAb3[key],
      c = wagonClasses.find((w) => w.key === key)!;
    expect(offerFor(c.model)?.suppliers).toEqual(['elsass']);
    expect(
      fleetEntries.some((e) =>
        e.variants.some((v) => v.model === c.model && v.purchasable),
      ),
    ).toBe(true);
    const buy = (serial: number) =>
      purchasedVehicle({
        model: c.model,
        serial,
        id: key + serial,
        administration: 'elsass',
        pickup: null,
        visit: null,
        time: 0,
      });
    const v = buy(1);
    expect(v.number).toBe(spec.number);
    expect(axlesOf(v)).toEqual([-spec.axleBase / 2, 0, spec.axleBase / 2]);
    expect(brakeEquipment(v).handWeight).toBe(10);
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    const anchors = placedCoachParts(key).find(
      (p) => p.id === 'coach',
    )!.anchors!;
    for (const id of [
      'shunterFrontRight',
      'shunterRearRight',
      'boarding:2:1',
      'boarding:2:-1',
      'coupling:1',
      'coupling:-1',
    ])
      expect(anchors[id]).toBeDefined();
    for (let i = 1; i <= 20; i++) {
      const number = buy(i).number;
      expect(
        coachLegends(key, false, number).some(([label]) => label === number),
      ).toBe(true);
      numbers.add(number);
    }
  }
  expect(numbers.size).toBe(40);
});

it('verkauft den E.L. D3 mit eigener Nummernfolge und drei laufenden Achsen', () => {
  const c = wagonClasses.find((w) => w.key === 'el073')!;
  expect(offerFor(c.model)?.suppliers).toEqual(['elsass']);
  expect(
    catalogCards(wagonEntries(), 'elsass').some((card) => card.title === 'D3'),
  ).toBe(true);
  expect(
    fleetEntries.some((e) =>
      e.variants.some((v) => v.model === c.model && v.purchasable),
    ),
  ).toBe(true);
  const buy = (serial: number) =>
    purchasedVehicle({
      model: c.model,
      serial,
      id: 'd' + serial,
      administration: 'elsass',
      pickup: null,
      visit: null,
      time: 0,
    });
  expect([1, 64, 65, 119, 120].map((i) => buy(i).number)).toEqual([
    '1204',
    '1267',
    '1149',
    '1203',
    '52000',
  ]);
  const v = buy(2);
  expect(
    coachLegends('el073', false, v.number).some(([text]) => text === '1205'),
  ).toBe(true);
  expect(axlesOf(v)).toEqual([-3.75, 0, 3.75]);
  expect(brakeEquipment(v).handWeight).toBe(10);
  expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
  const anchors = placedCoachParts('el073').find(
    (p) => p.id === 'coach',
  )!.anchors!;
  for (const id of [
    'shunterFrontRight',
    'shunterRearRight',
    'boarding:5:1',
    'boarding:5:-1',
    'coupling:1',
    'coupling:-1',
  ])
    expect(anchors[id]).toBeDefined();
});
