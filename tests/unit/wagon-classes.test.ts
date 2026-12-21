import { passengerStock } from '../../src/simulation/world-fleet';
import { describe, expect, it } from 'vitest';
import {
  cabVariant,
  cargoSpec,
  wagonClass,
  wagonClasses,
  wagonSpec,
} from '../../src/simulation/wagon-classes';
import { createWorld, visitingFleet } from '../../src/simulation/world';

describe('Wagenkatalog 1880–1920', () => {
  it('führt Güter- und Personenzugwagen mit plausiblen Daten', () => {
    expect(wagonClasses.filter((c) => c.group === 'Güter')).toHaveLength(27);
    expect(wagonClasses.filter((c) => c.group === 'Person')).toHaveLength(19);
    expect(new Set(wagonClasses.map((c) => c.key)).size).toBe(
      wagonClasses.length,
    );
    for (const c of wagonClasses) {
      expect(c.since).toBeGreaterThanOrEqual(1875);
      expect(c.since).toBeLessThanOrEqual(1920);
      expect([2, 3, 4]).toContain(c.axles);
      expect(c.length).toBeGreaterThan(5);
      expect(c.weight / c.length).toBeLessThanOrEqual(3.6);
      expect(c.loads.length).toBeGreaterThan(0);
    }
  });

  it('ordnet jeder Bauart im Spiel einen Katalogeintrag zu', () => {
    const s = createWorld();
    for (const v of Object.values(s.vehicles).filter(
      (v) => v.kind !== 'locomotive',
    ))
      expect(wagonClass(v.model)).not.toBeNull();
  });

  it('leitet transportierbare Waren aus der Bauart statt aus dem Namen ab', () => {
    const om = 'Om · Offener Verbandswagen';
    const g = 'G · Gedeckter Verbandswagen';
    expect(cargoSpec(om, 'Schotter')).toEqual({
      commodity: 'Schotter',
      amount: 15,
      duration: 90,
    });
    expect(cargoSpec(om, 'Rundholz')).toMatchObject({ amount: 12 });
    expect(cargoSpec(g, 'Schnittholz')).toBeNull();
    expect(cargoSpec(g, 'Stückgut')).toMatchObject({ duration: 75 });
    expect(cargoSpec(g, 'Schotter')).toBeNull();
    expect(cargoSpec('Ommk · Katalog', 'Schotter')).toBeNull();
  });

  it('bietet wahlweise Bremserhaus als Variante derselben Bauart', () => {
    const ommk = wagonClasses.find((c) => c.key === 'ommk')!;
    expect(cabVariant(ommk)).toEqual({
      length: 9.8,
      weight: 10.8,
      assumed: ['Eigengewicht'],
    });
    const g = wagonClasses.find((c) => c.key === 'g')!;
    expect(cabVariant(g)).toEqual({
      length: 9.6,
      weight: 10.1,
      assumed: ['Eigengewicht'],
    });
    for (const key of ['ssml', 'ot', 'sml', 'x'])
      expect(cabVariant(wagonClasses.find((c) => c.key === key)!)).toBeNull();
  });

  it('übernimmt Maße und Bremserhaus der Bauart in den Fahrzeugbestand', () => {
    const state = createWorld();
    const { vehicles, consists } = state;
    const cabs = consists
      .filter((c) => !c.offstage)
      .flatMap((c) => c.vehicleIds)
      .filter((id) => vehicles[id].brakeCab);
    expect(cabs).toEqual(['wagen-03', 'wagen-04', 'wagen-06']);
    expect(vehicles['wagen-01']).toMatchObject({ length: 8.8, weight: 8.5 });
    expect(vehicles['wagen-03']).toMatchObject({ length: 8.8, weight: 9.3 });
    expect(vehicles['wagen-05']).toMatchObject({
      length: 9.3,
      brakeCab: false,
    });
    expect(vehicles['wagen-06']).toMatchObject({ length: 9.6, weight: 10.1 });
    expect(
      visitingFleet(state, [{ classKey: 'g', brakeCab: true }])['zug-wagen-1']
        .brakeCab,
    ).toBe(true);
    const { 'gepaeckwagen-1': post, ...coaches } = passengerStock(state);
    for (const coach of Object.values(coaches))
      expect(coach).toMatchObject(wagonSpec(coach.model, true));
    expect(post).toMatchObject({
      model: wagonClasses.find((c) => c.key === 'pw3')!.model,
      cargo: 'Gepäck',
    });
    expect(() => wagonSpec('Unbekannt', false)).toThrow('Unbekannte');
  });
});
