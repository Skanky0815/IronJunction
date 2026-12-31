import { visibleFreight } from '../../src/rendering/visible-freight';
import { expect, it } from 'vitest';
import { bulkLoadOf } from '../../src/rendering/cargo-bed';
import { omkVehicleVariant } from '../../src/rendering/omk-vehicle-layout';
import { placedPfw } from '../../src/rendering/pfw-model';
import { placedA8 } from '../../src/rendering/a8-model';
import { placedFischwagen } from '../../src/rendering/fischwagen-model';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { cargoSound } from '../../src/ui/sound/industry-profiles';

it('unterscheidet Schüttungen, Mauerziegel und Dachpfannen', () => {
  expect(
    [
      'Ton',
      'Rübenschnitzel',
      'Zuckerrüben',
      'Gebrannter Kalk',
      'Kalkstein',
    ].map(bulkLoadOf),
  ).toEqual(['clay', 'pulp', 'beets', 'quicklime', 'limestone']);
  for (const brakeCab of [true, false]) {
    const base = brakeCab ? 'cab' : 'platform';
    for (const [cargo, suffix] of [
      ['Ton', 'Clay'],
      ['Ziegel', 'Bricks'],
      ['Dachpfannen', 'Tiles'],
    ]) {
      expect(omkVehicleVariant({ load: 12, brakeCab, cargo })).toBe(
        base + suffix,
      );
      expect(omkVehicleVariant({ load: 0, brakeCab, cargo })).toBe(base);
    }
  }
});

it.each([false, true])(
  'zeigt nur bei vorhandener Ladung Tiere und Fischkörbe (beladen %s)',
  (loaded) => {
    const parts = placedPfw(0, { door: 1, hatch: 1 }, loaded);
    for (const id of ['horse', 'trunk'])
      expect(
        parts.filter((p) => p.id.startsWith('pfw:' + id + ':')),
      ).toHaveLength(loaded ? 4 : 0);
    for (const cab of [true, false]) {
      const sheep = placedA8(cab, 0, undefined, '', loaded).filter((p) =>
        p.id.includes(':sheep:'),
      );
      expect(new Set(sheep.map((p) => p.position.z)).size).toBe(loaded ? 2 : 0);
    }
    expect(
      placedFischwagen(0, 1, undefined, loaded).some((p) =>
        p.id.startsWith('fischwagen:basket:'),
      ),
    ).toBe(loaded);
  },
);

it.each(['Petroleum', 'Teer'] as const)(
  'trennt beim Anfahren und nach Arbeitsende den Schlauch für %s',
  (commodity) => {
    const s = cargoDoorState(),
      o = s.orders[0],
      id = o.vehicleId;
    s.vehicles[id].model = wagonClasses.find((w) => w.key === 'kessel')!.model;
    o.commodity = commodity;
    const c = s.consists.find((c) => c.vehicleIds.includes(id))!;
    const state = () => cargoDoorStates(s).get(id);
    expect(state()?.door).toBe(1);
    expect(!!state()?.tar).toBe(commodity === 'Teer');
    expect(cargoSound(commodity)).toBe('water');
    c.speed = 0.1;
    expect(state()).toBeUndefined();
    c.speed = 0;
    o.phase = 'ready';
    expect(state()).toBeUndefined();
  },
);

it('spart verdeckte Ladung nur bei geschlossenen, blickdichten Wagen ein', () => {
  const s = cargoDoorState();
  const v = { ...Object.values(s.vehicles)[0], load: 5 };
  for (const kind of [
    'g10',
    'gml',
    'iic13',
    'nm',
    'fischwagen',
    'bierwagen',
  ] as const) {
    expect(visibleFreight(kind, v, 0).load).toBe(0);
    expect(visibleFreight(kind, v, 0.01)).toBe(v);
  }
  for (const kind of ['v', 'pfw', 'omk', 'ommk'] as const)
    expect(visibleFreight(kind, v, 0)).toBe(v);
  expect(v.load).toBe(5);
});
