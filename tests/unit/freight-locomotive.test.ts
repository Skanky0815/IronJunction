import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import {
  FOREIGN_FREIGHT_MODELS,
  foreignFreightModel,
} from '../../src/simulation/freight-locomotive';
import type { GameState } from '../../src/shared/types';
import { offers } from '../../src/simulation/procurement';

const WAGON = offers().find((o) => o.kind === 'wagon')!.model;

function drawn(s: GameState) {
  return s.vehicles[s.freight!.locomotiveId].model;
}

function inConsist(s: GameState, id: string) {
  return s.consists.some((c) => c.vehicleIds.includes(id));
}

function seedWithSwap(s: GameState) {
  const probe = structuredClone(s);
  for (let seed = 1; ; seed++) {
    probe.seed = seed;
    const models = [0, 1, 2].map((visit) => {
      probe.freight = { visit } as GameState['freight'];
      return foreignFreightModel(probe);
    });
    if (new Set(models).size === 2) return seed;
  }
}

function finishVisit(s: GameState) {
  s.freight!.phase = 'complete';
  s.freight!.availableAt = s.time;
}

describe('Lok der fremden Übergabe', () => {
  it('würfelt reproduzierbar zwischen G 8.1 und G 3', () => {
    const s = createWorld();
    const models = new Set<string>();
    for (let visit = 0; visit < 20; visit++) {
      s.freight = { visit } as GameState['freight'];
      models.add(foreignFreightModel(s));
      expect(foreignFreightModel(s)).toBe(foreignFreightModel(s));
    }
    expect([...models].sort()).toEqual([...FOREIGN_FREIGHT_MODELS].sort());
  });

  it('setzt bei jeder Anforderung die gewürfelte Lok ein und lässt keine alte Lok zurück', () => {
    const s = loadingWorld();
    s.seed = seedWithSwap(s);
    const seen = new Set<string>();
    for (let visit = 0; visit < 3; visit++) {
      const before = s.freight?.locomotiveId;
      applyCommand(s, { type: 'buyVehicle', model: WAGON });
      applyCommand(s, { type: 'requestFreight', drawLocomotive: true });
      expect(s.events.at(-1)?.kind).not.toBe('warning');
      seen.add(drawn(s));
      expect(FOREIGN_FREIGHT_MODELS).toContain(drawn(s));
      if (before && before !== s.freight!.locomotiveId)
        expect(s.vehicles[before]).toBeUndefined();
      for (const id of Object.keys(s.vehicles))
        expect(inConsist(s, id)).toBe(true);
      finishVisit(s);
    }
    expect(seen.size).toBe(2);
  });
});
