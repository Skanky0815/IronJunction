import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../../src/simulation/vehicle-variants';
import { shunterWagon } from '../../src/simulation/shunter-uncoupling';
import { SHUNTER_PLATFORMS } from '../../src/shared/shunter-platforms';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { shunterSpot } from '../../src/rendering/shunter-spot';

function sample() {
  const s = createWorld();
  const c = s.consists.find((c) => c.id === 'c1')!;
  const wagons = s.consists.find((c) => c.id === 'c3')!;
  c.vehicleIds = [...wagons.vehicleIds, ...c.vehicleIds];
  wagons.vehicleIds = [];
  c.movementMode = 'shunt';
  return { s, c };
}

describe('Rangierer auf der Wagenbühne (#251)', () => {
  it('fährt auf dem lokfernsten Wagen mit, im Stand wie in Fahrt', () => {
    const { s, c } = sample();
    const outer = c.vehicleIds[0];
    const end = s.vehicles[outer].facing;
    expect(shunterWagon(s, c)).toMatchObject({ id: outer, end });
    c.speed = 1;
    expect(shunterSpot(s, c)).toEqual({
      kind: 'mounted',
      vehicleId: outer,
      end,
      y: end,
    });
  });

  it('steht beim Ziehen am Schluss, auf dem lokfernen Ende', () => {
    const { s, c } = sample();
    c.vehicleIds.reverse();
    const outer = c.vehicleIds.at(-1)!;
    expect(shunterWagon(s, c)).toMatchObject({
      id: outer,
      end: -s.vehicles[outer].facing,
    });
  });

  it('folgt einem Richtungswechsel ohne Verdopplung', () => {
    const { s, c } = sample();
    const before = shunterWagon(s, c)!;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    const after = shunterWagon(s, c)!;
    expect(after.id).toBe(before.id);
    expect(after.end).toBe(before.end);
  });

  it.each(['train', 'offstage', 'ohne-lok'] as const)(
    'zeigt keinen Rangierer bei %s',
    (reason) => {
      const { s, c } = sample();
      if (reason === 'train') c.movementMode = 'train';
      if (reason === 'offstage') c.offstage = 'Lindenau';
      if (reason === 'ohne-lok') c.vehicleIds.pop();
      expect(shunterWagon(s, c)).toBeNull();
    },
  );

  it('kennt genau die Bauarten mit Trittanker an beiden Enden', () => {
    for (const spec of wagonClasses)
      for (const brakeCab of wagonVariantOptions(spec).brakeCab) {
        const v = wagonVehicle(
          spec,
          { id: 'personal', number: '1', owner: 'K.P.E.V.' },
          { ...standardVariant, brakeCab },
        );
        for (const end of [-1, 1] as const) {
          const stand = wagonPersonnelAnchor(v, end);
          expect(!!stand, `${spec.key}:${end}`).toBe(
            SHUNTER_PLATFORMS.has(spec.key),
          );
          if (stand) expect(stand.x * end).toBeGreaterThan(0);
        }
      }
  });

  it('lässt ohne Trittanker am lokfernsten Wagen keine Figur erscheinen', () => {
    const { s, c } = sample();
    const spec = wagonClasses.find((x) => x.key === 'x')!;
    const v = wagonVehicle(spec, { id: 'ohne', number: '1', owner: 'K' });
    s.vehicles[v.id] = v;
    c.vehicleIds.unshift(v.id);
    expect(shunterWagon(s, c)).toBeNull();
  });
});

describe('Rangierer-Slot der Loks (#251)', () => {
  it('nutzt die vorhandenen Tritte von T 3 vorn und G 3 hinten', async () => {
    const { locoSlot } = await import('../../src/shared/shunter-platforms');
    expect(locoSlot('Preußische T 3', 1)?.existing).toBe(true);
    expect(locoSlot('Preußische G 3', -1)?.existing).toBe(true);
    for (const model of [
      'Preußische T 3',
      'Preußische T 11',
      'Preußische G 8.1',
      'Preußische P 8',
      'Preußische S 9',
      'Preußische G 3',
    ])
      for (const end of [-1, 1] as const)
        expect(locoSlot(model, end), `${model}:${end}`).toBeTruthy();
  });
});
