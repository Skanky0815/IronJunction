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

const byKey = (key: string) => wagonClasses.find((c) => c.key === key)!;

describe('Wagenkatalog 1845–1920', () => {
  it('führt Güter- und Personenzugwagen mit plausiblen Daten', () => {
    for (const group of ['Güter', 'Person'])
      expect(wagonClasses.some((c) => c.group === group)).toBe(true);
    for (const field of ['key', 'model'] as const)
      expect(new Set(wagonClasses.map((c) => c[field])).size).toBe(
        wagonClasses.length,
      );
    for (const c of wagonClasses) {
      expect(c.mark.trim()).not.toBe('');
      expect(c.name.trim()).not.toBe('');
      expect(c.info.trim()).not.toBe('');
      if (['wueA', 'wueB', 'wueC'].includes(c.key)) expect(c.since).toBe(1845);
      else expect(c.since).toBeGreaterThanOrEqual(1858);
      expect(c.since).toBeLessThanOrEqual(1920);
      if (['ab6u', 'wl6u', 'wr6u'].includes(c.key)) expect(c.axles).toBe(6);
      else expect([2, 3, 4]).toContain(c.axles);
      expect(c.length).toBeGreaterThan(5);
      expect(c.length).toBeLessThan(25);
      expect(c.weight).toBeGreaterThan(0);
      expect(c.weight / c.length).toBeLessThanOrEqual(3.6);
      expect(c.maxSpeed).toBeGreaterThan(0);
      expect(c.suppliers.length).toBeGreaterThan(0);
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
    for (const c of wagonClasses) {
      const cab = cabVariant(c);
      if (c.cab !== 'optional') {
        expect(cab).toBeNull();
        continue;
      }
      expect(cab!.length).toBeGreaterThanOrEqual(c.length);
      expect(cab!.length - c.length).toBeLessThan(1.5);
      expect(cab!.weight).toBeGreaterThan(c.weight);
    }
    for (const key of ['ommk', 'g'])
      expect(cabVariant(byKey(key))).not.toBeNull();
    for (const key of ['ssml', 'ot', 'sml', 'x'])
      expect(cabVariant(byKey(key))).toBeNull();
  });

  it('übernimmt Maße und Bremserhaus der Bauart in den Fahrzeugbestand', () => {
    const state = createWorld();
    const wagons = Object.values(state.vehicles).filter(
      (v) => v.kind !== 'locomotive' && wagonClass(v.model),
    );
    expect(wagons.length).toBeGreaterThan(0);
    for (const v of wagons)
      expect(v).toMatchObject(wagonSpec(v.model, v.brakeCab));
    expect(wagons.some((v) => v.brakeCab)).toBe(true);
    expect(wagons.some((v) => !v.brakeCab)).toBe(true);
    expect(
      visitingFleet(state, [{ classKey: 'g', brakeCab: true }])['zug-wagen-1']
        .brakeCab,
    ).toBe(true);
    const { 'gepaeckwagen-1': post, ...coaches } = passengerStock(state);
    for (const coach of Object.values(coaches))
      expect(coach).toMatchObject(wagonSpec(coach.model, true));
    expect(post).toMatchObject({ model: byKey('pw3').model, cargo: 'Gepäck' });
    expect(() => wagonSpec('Unbekannt', false)).toThrow('Unbekannte');
  });
});
