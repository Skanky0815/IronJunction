import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { transferStaged } from '../../src/simulation/transfer-staging';

describe('Anmeldung vom Übergabegleis', () => {
  it('erfordert Stillstand auf dem Übergabegleis und Rangierfahrt', () => {
    const state = createWorld();
    const c = state.consists.find((c) => c.id === 'c1')!;
    expect(transferStaged(state, c)).toBe(false);
    c.path = [{ edgeId: 'g4', direction: 1 }];
    c.head = 300;
    expect(transferStaged(state, c)).toBe(true);
    c.speed = 0.1;
    expect(transferStaged(state, c)).toBe(false);
    c.speed = 0;
    c.target = 310;
    expect(transferStaged(state, c)).toBe(false);
    c.target = null;
    c.movementMode = 'train';
    expect(transferStaged(state, c)).toBe(false);
    c.movementMode = 'shunt';
    c.offstage = 'west';
    expect(transferStaged(state, c)).toBe(false);
  });
});
