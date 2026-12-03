import { describe, expect, it } from 'vitest';
import { vehicleCosts } from '../../src/simulation/prices';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { createWorld } from '../../src/simulation/world';

describe('Fahrzeugkosten', () => {
  it('derives purchase price and daily upkeep for every class', () => {
    for (const c of locomotiveClasses) {
      const cost = vehicleCosts(c.model, 'locomotive');
      expect(cost.purchase % 500).toBe(0);
      expect(cost.upkeep).toBeGreaterThan(0);
    }
    for (const c of wagonClasses) {
      const kind = c.group === 'Person' ? 'coach' : 'wagon';
      const cost = vehicleCosts(c.model, kind);
      expect(cost.purchase % 100).toBe(0);
      expect(cost.upkeep).toBeGreaterThanOrEqual(0.5);
    }
  });

  it('prices a heavy goods engine above a small tank engine and a coach above a goods wagon', () => {
    const t3 = vehicleCosts('Preußische T 3', 'locomotive');
    const g81 = vehicleCosts('Preußische G 8.1', 'locomotive');
    const om = vehicleCosts('Om · Offener Verbandswagen', 'wagon');
    const c3 = vehicleCosts('Preußischer Abteilwagen · III. Klasse', 'coach');
    expect(g81.purchase).toBeGreaterThan(t3.purchase);
    expect(c3.purchase).toBeGreaterThan(om.purchase);
    expect({ t3, g81, om, c3 }).toEqual({
      t3: { purchase: 32000, upkeep: 16 },
      g81: { purchase: 115500, upkeep: 58 },
      om: { purchase: 4700, upkeep: 1.5 },
      c3: { purchase: 18700, upkeep: 5.5 },
    });
  });

  it('writes the costs into every vehicle of the fleet', () => {
    const s = createWorld();
    for (const v of Object.values(s.vehicles))
      expect({ purchase: v.purchaseCost, upkeep: v.operatingCost }).toEqual(
        vehicleCosts(v.model, v.kind, v.weight),
      );
  });
});
