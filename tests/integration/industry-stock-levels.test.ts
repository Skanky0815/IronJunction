import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { storeState } from '../../src/simulation/economy-state';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import { pwpostRampState } from '../../src/test-levels/levels/e2e-pwpost-rampe';
import {
  goodsShedLevel,
  quarryLevel,
} from '../../src/rendering/industry-stock';

function shed(s: GameState, parcels: number) {
  storeState(s, 'goodsShed', 'Stückgut')!.amount = parcels;
  storeState(s, 'goodsShed', 'Expressgut')!.amount = 0;
  storeState(s, 'goodsShed', 'Post')!.amount = 0;
  storeState(s, 'goodsShed', 'Seefisch')!.amount = 7.5;
}

function run(s: GameState, done: () => boolean, seconds: number) {
  s.paused = false;
  for (let i = 0; i < seconds * 20 && !done(); i++) tick(s);
  return done();
}

describe('Stufenwechsel der sichtbaren Lager', () => {
  it('lässt den Schotterhaufen durch die Produktion wachsen', () => {
    const s = createWorld();
    storeState(s, 'mine', 'Schotter')!.amount = 44;
    const before = quarryLevel(s);
    expect(run(s, () => quarryLevel(s) > before, 2 * 3600)).toBe(true);
  });

  it('lässt den Schotterhaufen beim Beladen der Wagen schrumpfen', () => {
    const s = quarryGameSetup();
    const before = quarryLevel(s);
    applyCommand(s, { type: 'loadQuarry', consistId: s.consists[0].id });
    expect(run(s, () => !s.consists[0].quarry, 600)).toBe(true);
    expect(quarryLevel(s)).toBeLessThan(before);
  });

  it('füllt die Rampe durch angelieferte Wagen', () => {
    const s = pwpostRampState();
    shed(s, 20);
    const before = goodsShedLevel(s);
    expect(run(s, () => goodsShedLevel(s) > before, 3600)).toBe(true);
  });

  it('leert die Rampe durch die Ortsversorgung', () => {
    const s = createWorld();
    shed(s, 23.5);
    const before = goodsShedLevel(s);
    expect(run(s, () => goodsShedLevel(s) < before, 2 * 3600)).toBe(true);
  });
});
