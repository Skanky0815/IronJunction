import { expect, it } from 'vitest';
import { talbots } from '../../src/shared/el-talbot';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { placedOt, otPlates } from '../../src/rendering/ot-model';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { catalogCards } from '../../src/ui/catalog/catalog-groups';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { fleetEntries } from '../../src/site/landing/fleet-data';

it('gruppiert beide Talbots mit eigenen Nummernreihen, Bühnen und Radsätzen', () => {
  expect(
    catalogCards(wagonEntries(), 'elsass').find((c) => c.title === 'Talbot')
      ?.members,
  ).toHaveLength(2);
  const seen = new Set<string>();
  for (const t of talbots) {
    const { model, key } = t;
    expect(offerFor(model)?.suppliers).toEqual(['elsass']);
    expect(
      fleetEntries.some((e) =>
        e.variants.some((v) => v.model === model && v.purchasable),
      ),
    ).toBe(true);
    const buy = (serial: number) =>
      purchasedVehicle({
        model,
        serial,
        id: key + serial,
        administration: 'elsass',
        pickup: null,
        visit: null,
        time: 0,
      });
    const v = buy(1);
    expect(v.number).toBe(t.number);
    expect(axlesOf(v).map((x) => Number(x.toFixed(3)))).toEqual(t.axles);
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    const parts = placedOt({ ...v, load: v.capacity, cargo: 'Eisenerz' });
    const anchors = parts.find((p) => p.id === 'ot')!.anchors!;
    for (const id of [
      'coupling:1',
      'coupling:-1',
      'shunter:1',
      'shunter:-1',
      'outlet:3:1',
      'outlet:3:-1',
    ])
      expect(anchors[id]).toBeDefined();
    expect(parts.some((p) => p.id === 'ot:ore')).toBe(true);
    expect(parts.filter((p) => p.id.includes(':lid:'))).toHaveLength(2);
    for (let n = 1; n <= 52; n++) {
      const car = buy(n);
      expect(seen.has(car.number)).toBe(false);
      seen.add(car.number);
      expect(JSON.stringify(otPlates(car))).toContain(car.number);
    }
  }
});
