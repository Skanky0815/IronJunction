import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { tickProduction } from '../../src/simulation/economy-production';
import { industryState, storeState } from '../../src/simulation/economy-state';
import { INDUSTRIES, industry } from '../../src/simulation/industries';
import { validateSave } from '../../src/persistence/save';
import type { GameState, IndustryId } from '../../src/shared/types';

const HOUR = 3600;

function run(s: GameState, seconds: number, dt = 1) {
  for (let t = 0; t < seconds; t += dt) {
    s.time += dt;
    tickProduction(s, dt);
  }
}

function status(s: GameState, id: IndustryId, recipe = 0) {
  return industryState(s, id).recipes[recipe];
}

describe('Produktion und Lagerbestände', () => {
  it('lässt Sägewerk und Schotterwerk nach ihren Rezepten produzieren', () => {
    const s = createWorld();
    const logs = storeState(s, 'saw', 'Rundholz')!,
      boards = storeState(s, 'saw', 'Schnittholz')!,
      ballast = storeState(s, 'mine', 'Schotter')!;
    const start = [logs.amount, boards.amount, ballast.amount];
    run(s, 2 * HOUR);
    expect(logs.amount).toBeCloseTo(start[0] - 4, 6);
    expect(boards.amount).toBeCloseTo(start[1] + 3, 6);
    expect(ballast.amount).toBeCloseTo(start[2] + 16, 6);
    expect(boards.produced / logs.consumed).toBeCloseTo(0.75, 6);
    expect(status(s, 'saw').status).toBe('active');
  });

  it('produziert nicht außerhalb der Arbeitszeit und setzt unterbrochene Schichten fort', () => {
    const s = createWorld();
    s.time = 17.5 * HOUR;
    run(s, HOUR);
    expect(status(s, 'saw')).toMatchObject({
      status: 'interrupted',
      running: true,
    });
    const boards = storeState(s, 'saw', 'Schnittholz')!.amount;
    run(s, 11 * HOUR);
    expect(storeState(s, 'saw', 'Schnittholz')!.amount).toBe(boards);
    expect(status(s, 'mine').status).toBe('interrupted');
    const night = createWorld();
    night.time = 3 * HOUR;
    run(night, 10);
    expect(status(night, 'saw').status).toBe('closed');
    expect(status(night, 'lindenau').status).toBe('active');
    run(s, 1.5 * HOUR);
    expect(storeState(s, 'saw', 'Schnittholz')!.amount).toBeCloseTo(
      boards + 1.5,
      6,
    );
    expect(status(s, 'saw').status).toBe('active');
  });

  it('meldet Rohstoffmangel und volles Ausgangslager mit Grund', () => {
    const s = createWorld();
    const logs = storeState(s, 'saw', 'Rundholz')!;
    logs.consumed += logs.amount;
    logs.amount = 0;
    const ballast = storeState(s, 'mine', 'Schotter')!;
    ballast.produced += 115 - ballast.amount;
    ballast.amount = 115;
    run(s, 10);
    expect(status(s, 'saw').status).toBe('shortage');
    expect(status(s, 'mine').status).toBe('full');
    expect(logs.amount).toBe(0);
    expect(ballast.amount).toBe(115);
    expect(validateSave(s)).toEqual(s);
  });

  it('hält Bestände über zwei Tage nichtnegativ und innerhalb der Kapazität', () => {
    const s = createWorld();
    for (let i = 0; i < 2 * 24 * 60; i++) {
      tick(s, 60);
      for (const config of INDUSTRIES)
        for (const x of config.stores) {
          const amount = storeState(s, config.id, x.commodity)!.amount;
          expect(amount).toBeGreaterThanOrEqual(0);
          expect(amount).toBeLessThanOrEqual(x.capacity + 1e-9);
        }
    }
    expect(industry('lindenau', s).external).toBe(true);
    expect(validateSave(s)).toEqual(s);
  });

  it('unterbricht Produktion bei Pause und hängt nur von der Zahl der Takte ab', () => {
    const s = createWorld();
    applyCommand(s, { type: 'pause' });
    const paused = structuredClone(s);
    for (let i = 0; i < 2000; i++) tick(s);
    expect(s.economy).toEqual(paused.economy);
    applyCommand(s, { type: 'pause' });
    const fast = structuredClone(s);
    applyCommand(fast, { type: 'speed', speed: 8 });
    for (let i = 0; i < 4000; i++) {
      tick(s);
      tick(fast);
    }
    expect({ ...fast, speed: 1, events: [] }).toEqual({ ...s, events: [] });
  });
});
