import { expressAnchors } from '../../src/rendering/express-coach-anchors';
import { placedExpressDoors } from '../../src/rendering/express-coach-model';
import { expect, it } from 'vitest';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { ciwlKeys, ciwlStudies } from '../../src/shared/ciwl-studies';
import { expressSeatSlots } from '../../src/rendering/express-coach-anchors';
it.each(ciwlKeys)(
  'beschafft %s mit Dienstabteil, Dienstposten und passendem Laufwerk',
  (key) => {
    const c = ciwlStudies[key];
    const buy = (serial: number) =>
      purchasedVehicle({
        model: c.model,
        id: key + serial,
        serial,
        administration: 'preussen',
        pickup: null,
        visit: null,
        time: 0,
      });
    expect(offerFor(c.model)).toBeTruthy();
    const v = buy(1);
    expect(v.number).toContain(c.number);
    expect(buy(2).number).toContain(key === 'ciwl1868' ? '1869' : '1181');
    expect(v.capacity).toBe(0);
    expect(
      fleetEntries.some((e) =>
        e.variants.some((w) => w.model === v.model && w.purchasable),
      ),
    ).toBe(true);
    expect(axlesOf(v)).toHaveLength(4);
    expect(brakeEquipment(v).handWeight).toBeGreaterThan(0);
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    expect(
      vehicleEntry(v)
        ?.parts?.(v)
        .some((p) => p.id === 'express:brake-interior'),
    ).toBe(true);
    if (key === 'ciwl1180') expect(expressSeatSlots(key)).toHaveLength(0);
    for (const side of [-1, 1]) {
      expect(expressAnchors(key)['shunter:' + side]).toBeDefined();
      expect(placedExpressDoors(key, 0, 1, side)).not.toEqual(
        placedExpressDoors(key, 0, 0, side),
      );
    }
  },
);

it('öffnet beide Fourgon-Ladeöffnungen nur auf der gewählten Seite', () => {
  const cargo = (open: number, side: number) =>
    placedExpressDoors('ciwl1180', 0, open, side).filter((p) =>
      p.id.startsWith('express:cargo:'),
    );
  for (const side of [-1, 1]) {
    const closed = cargo(0, side);
    expect(closed).toHaveLength(8);
    for (const p of cargo(1, side)) {
      const [, , wall, d] = p.id.split(':');
      const before = closed.find((c) => c.id === p.id)!;
      const delta = (p.position.x - before.position.x) * Number(d);
      if (Number(wall) === side) expect(delta).toBeGreaterThan(1.11);
      else expect(p.position.x).toBe(before.position.x);
    }
  }
});
