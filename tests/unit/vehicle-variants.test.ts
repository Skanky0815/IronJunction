import { describe, expect, it } from 'vitest';
import {
  allowedVariant,
  rollVariant,
  standardVariant,
  wagonVariantOptions,
  type VariantOptions,
} from '../../src/simulation/vehicle-variants';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { weatheringTint } from '../../src/rendering/vehicle-weathering';

const byKey = (key: string) => wagonClasses.find((c) => c.key === key)!;
const who = { id: 'v-1', number: 'K.P.E.V. X 1', owner: 'Test' };
const keys = Array.from({ length: 64 }, (_, i) => `wagen-${i}`);

describe('Fahrzeugvarianten', () => {
  it('würfelt Varianten reproduzierbar aus Seed und Fahrzeug-ID', () => {
    const options: VariantOptions = {
      brakeCab: [false, true],
      liveries: ['standard', 'probe'],
      weathering: [10, 60],
    };
    const first = keys.map((k) => rollVariant(options, k, 7));
    expect(keys.map((k) => rollVariant(options, k, 7))).toEqual(first);
    expect(keys.map((k) => rollVariant(options, k, 8))).not.toEqual(first);
    for (const v of first) expect(allowedVariant(options, v)).toBe(true);
    expect(new Set(first.map((v) => v.brakeCab)).size).toBe(2);
    expect(new Set(first.map((v) => v.livery)).size).toBe(2);
  });

  it('leitet die zulässigen Varianten aus der Bauart ab', () => {
    expect(wagonVariantOptions(byKey('g')).brakeCab).toEqual([false, true]);
    expect(wagonVariantOptions(byKey('sml')).brakeCab).toEqual([false]);
    expect(wagonVariantOptions(byKey('ssml')).brakeCab).toEqual([true]);
    for (const c of wagonClasses) {
      const options = wagonVariantOptions(c);
      for (const k of keys.slice(0, 8))
        expect(() =>
          wagonVehicle(c, { ...who, id: k }, rollVariant(options, k, 3)),
        ).not.toThrow();
    }
  });

  it('weist unzulässige Varianten beim Bau zurück', () => {
    const sml = byKey('sml');
    expect(() =>
      wagonVehicle(sml, who, { ...standardVariant, brakeCab: true }),
    ).toThrow('nicht zulässig');
    expect(() =>
      wagonVehicle(sml, who, { ...standardVariant, livery: 'unbekannt' }),
    ).toThrow('nicht zulässig');
    expect(() =>
      wagonVehicle(sml, who, { ...standardVariant, weathering: 40 }),
    ).toThrow('nicht zulässig');
  });

  it('speichert Varianten und erkennt veränderte Ausprägungen', () => {
    const s = createWorld();
    for (const v of Object.values(s.vehicles))
      expect([v.livery, v.weathering]).toEqual(['standard', 0]);
    expect(() => validateSave(structuredClone(s))).not.toThrow();
    const worn = structuredClone(s);
    worn.vehicles['wagen-01'].weathering = 30;
    expect(() => validateSave(worn)).toThrow();
    const painted = structuredClone(s);
    painted.vehicles['wagen-01'].livery = 'probe';
    expect(() => validateSave(painted)).toThrow();
  });

  it('tönt gealterte Fahrzeuge schrittweise ab', () => {
    expect(weatheringTint(0)).toBe(0xffffff);
    expect(weatheringTint(100)).toBe(0xa89f8c);
    expect(weatheringTint(50)).toBeLessThan(0xffffff);
    expect(weatheringTint(50)).toBeGreaterThan(0xa89f8c);
  });
});
