import { describe, expect, it } from 'vitest';
import {
  cabVariant,
  cargoWork,
  wagonClass,
  wagonClasses,
  wagonSpec,
} from '../../src/simulation/wagon-classes';
import { orderFor } from '../../src/simulation/cargo';
import {
  createWorld,
  passengerFleet,
  visitingFleet,
} from '../../src/simulation/world';

describe('Wagenkatalog 1880–1920', () => {
  it('führt Güter- und Personenzugwagen mit plausiblen Daten', () => {
    expect(wagonClasses.filter((c) => c.group === 'Güter')).toHaveLength(14);
    expect(wagonClasses.filter((c) => c.group === 'Person')).toHaveLength(11);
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

  it('leitet Wagenaufträge aus der Bauart statt aus dem Namen ab', () => {
    const om = { model: 'Om · Offener Verbandswagen', load: 0 };
    const g = { model: 'G · Gedeckter Verbandswagen', load: 0 };
    expect(cargoWork(om)).toEqual({
      site: 'mine',
      commodity: 'Schotter',
      amount: 15,
      duration: 90,
    });
    expect(cargoWork(g)).toMatchObject({ commodity: 'Holz', amount: 12 });
    expect(cargoWork({ ...g, load: 8 })).toMatchObject({
      commodity: 'Stückgut',
      duration: 60,
    });
    expect(cargoWork({ ...om, load: 8 })).toBeNull();
    const s = createWorld();
    expect(() =>
      orderFor({ ...s.vehicles['wagen-01'], model: 'Ommk · Katalog' }),
    ).toThrow('keine Wagenaufträge');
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
      length: 10.3,
      weight: 10.1,
      assumed: ['Länge über Puffer', 'Eigengewicht'],
    });
    for (const key of ['ssml', 'ot', 'sml', 'x'])
      expect(cabVariant(wagonClasses.find((c) => c.key === key)!)).toBeNull();
  });

  it('übernimmt Maße und Bremserhaus der Bauart in den Fahrzeugbestand', () => {
    const { vehicles } = createWorld();
    const cabs = Object.values(vehicles)
      .filter((v) => v.brakeCab)
      .map((v) => v.id);
    expect(cabs).toEqual(['wagen-03', 'wagen-04', 'wagen-05', 'wagen-06']);
    expect(vehicles['wagen-01']).toMatchObject({ length: 8.8, weight: 8.5 });
    expect(vehicles['wagen-03']).toMatchObject({ length: 9.5, weight: 9.3 });
    expect(vehicles['wagen-06']).toMatchObject({ length: 10.3, weight: 10.1 });
    expect(visitingFleet(vehicles)['zug-wagen-6'].brakeCab).toBe(true);
    const { 'bahnpostwagen-1': post, ...coaches } = passengerFleet(vehicles);
    for (const coach of Object.values(coaches))
      expect(coach).toMatchObject({ brakeCab: true, length: 12, weight: 17 });
    expect(post).toMatchObject({
      model: wagonClasses.find((c) => c.mark === 'Post')!.model,
      cargo: 'Post',
    });
    expect(() => wagonSpec('Unbekannt', false)).toThrow('Unbekannte');
  });
});
