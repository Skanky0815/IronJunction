import { expressAnchors } from '../../src/rendering/express-coach-anchors';
import { placedExpressDoors } from '../../src/rendering/express-coach-model';
import { expect, it } from 'vitest';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import {
  oldKeys,
  oldPostPreview,
  oldPreview,
  salonKeys,
  salonPreview,
} from '../../src/review/oldenburg-coaches';

it('kauft den PwPost mit fortlaufender Nummer und getrennten Ladestellen', () => {
  const v = oldPostPreview();
  expect(offerFor(v.model)?.suppliers).toEqual(['oldenburg']);
  expect(
    fleetEntries.some((e) =>
      e.variants.some((w) => w.model === v.model && w.purchasable),
    ),
  ).toBe(true);
  expect(v.number).toBe('PwPost 43001');
  expect(
    purchasedVehicle({
      model: v.model,
      id: 'post2',
      serial: 2,
      administration: 'oldenburg',
      pickup: null,
      visit: null,
      time: 0,
    }).number,
  ).toBe('PwPost 43002');
  expect(axlesOf(v)).toEqual([-2.15, 2.15]);
  expect(brakeEquipment(v).handWeight).toBeGreaterThan(0);
  expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
  const parts = vehicleEntry(v)?.parts?.(v) ?? [];
  for (const tag of [
    'cargo:post',
    'cargo:luggage',
    'shunter:1',
    'shunter:-1',
    'coupling:1',
    'coupling:-1',
  ])
    expect(parts.some((p) => p.anchors?.[tag])).toBe(true);
});
for (const key of oldKeys) {
  it(
    key +
      ' ist in Oldenburg mit eigener Nummer, Bremse und Trittankern kaufbar',
    () => {
      const first = oldPreview(key);
      const local = key === 'oldC';
      expect(offerFor(first.model)?.suppliers).toEqual(['oldenburg']);
      expect(
        fleetEntries.some((e) =>
          e.variants.some((v) => v.model === first.model && v.purchasable),
        ),
      ).toBe(true);
      expect(first.number).toBe(local ? 'C 2762' : 'ABC4ü 652');
      const second = purchasedVehicle({
        model: first.model,
        id: key + '2',
        serial: 2,
        administration: 'oldenburg',
        pickup: null,
        visit: null,
        time: 0,
      });
      expect(second.number).toBe(local ? 'C 2763' : 'ABC4ü 653');
      expect(brakeEquipment(first).handWeight).toBeGreaterThan(0);
      expect(axlesOf(first).map((x) => Number(x.toFixed(2)))).toEqual(
        local ? [-4, 4] : [-8.05, -5.55, 5.55, 8.05],
      );
      const parts = vehicleEntry(first)?.parts?.(first) ?? [];
      for (const end of [-1, 1] as const) {
        expect(vehicleBrakemanParts(first, end).length).toBeGreaterThan(0);
        for (const tag of ['coupling', 'shunter'])
          expect(parts.some((p) => p.anchors?.[tag + ':' + end])).toBe(true);
      }
    },
  );
}
it('führt die Einzelstücke als Sonderzugwagen mit drei Achsen', () => {
  for (const key of salonKeys) {
    const v = salonPreview(key),
      hof = key === 'old90';
    expect(offerFor(v.model)).toBeFalsy();
    expect(v.number).toBe(hof ? '1' : '26');
    const pivot = hof ? 4.25 : 3.45;
    expect(axlesOf(v)).toEqual([-pivot, 0, pivot]);
    expect(vehicleBrakemanParts(v, 1).length > 0).toBe(!hof);
    expect(
      fleetEntries.some((e) =>
        salonKeys.every((k) =>
          e.variants.some(
            (w) => w.model === salonPreview(k).model && !w.purchasable,
          ),
        ),
      ),
    ).toBe(true);
  }
});

it('lässt die Aussichtsstirn frei und ordnet die Einstiege den Stufen zu', () => {
  const hof = expressAnchors('old90');
  const aussicht = expressAnchors('old91');
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      expect(hof['boarding:' + end + ':' + side].x).toBe(end * 4.46);
    }
  }
  expect(
    Object.keys(aussicht).filter((k) => k.startsWith('boarding:')),
  ).toEqual(['boarding:-1:1']);
  expect(aussicht['boarding:-1:1'].x).toBe(-4.91);
  expect(placedExpressDoors('old91', 0, 1, 1)).toHaveLength(1);
  expect(placedExpressDoors('old90', 0, 1, 1)).toHaveLength(4);
});
