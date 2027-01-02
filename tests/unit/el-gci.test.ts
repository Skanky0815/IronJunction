import { expect, it } from 'vitest';
import { elGci, type GciKey } from '../../src/shared/el-gci';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { localSeats } from '../../src/rendering/bay-local-interior';
import { placedLocal } from '../../src/rendering/bay-local';
import { localDoors } from '../../src/rendering/bay-local-motion';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { catalogCards } from '../../src/ui/catalog/catalog-groups';

function buy(key: GciKey, serial: number) {
  return purchasedVehicle({
    model: elGci[key].name,
    serial,
    id: key + serial,
    administration: 'elsass',
    pickup: null,
    visit: null,
    time: 0,
  });
}
it('führt zwei E.L. Gci mit getrennten Nummernkreisen auf einer Karte', () => {
  const cards = catalogCards(wagonEntries(), 'elsass').filter(
    (c) => c.title === 'Gci',
  );
  expect(cards).toHaveLength(1);
  expect(cards[0].members).toHaveLength(2);
  const numbers = new Set<string>();
  for (const key of ['elDietrich', 'elMan'] as const) {
    const v = buy(key, 1);
    expect(offerFor(v.model)?.suppliers).toEqual(['elsass']);
    expect(v.number).toBe(elGci[key].number);
    expect(v.capacity).toBe(key === 'elMan' ? 5 : 0);
    expect(localSeats(key)).toHaveLength(elGci[key].seats);
    expect(axlesOf(v)).toEqual([-2.75, 2.75]);
    expect(brakeEquipment(v).openStand).toBe(true);
    for (let i = 1; i <= 55; i++) numbers.add(buy(key, i).number);
  }
  expect(numbers.size).toBe(110);
});
it.each([-1, 1])('öffnet beim Stückgut nur die Ladeseite %i', (side) => {
  const parts = placedLocal('elMan');
  const doors = localDoors(parts, {
    doorSide: 0,
    door: 0,
    wheelAngle: 0,
    cargo: { door: 1, doorSide: side },
  });
  for (const s of [-1, 1]) {
    const id = 'local:load:' + s + ':gci';
    const origin = parts.find((p) => p.id === id)!.position;
    const door = doors.find((p) => p.id === id)!;
    expect(door.position.x - origin.x).toBeCloseTo(s === side ? -1.69 : 0);
  }
});
