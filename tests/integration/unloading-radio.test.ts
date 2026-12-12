import { describe, expect, it } from 'vitest';
import { startWork } from '../helpers/cargo-work';
import { sawHead } from '../helpers/saw-zone';
import type { GameState } from '../../src/shared/types';
import { tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { storeState } from '../../src/simulation/economy-state';
import { voiceText } from '../../src/shared/voice-lines';
import { validateSave } from '../../src/persistence/save';

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}

const unloadingCalls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'cargo-unloading');

function wagonsAtSaw(s = loadingWorld()) {
  const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = sawHead(s);
  return { s, c };
}

describe('Funkmeldung zum Entladebeginn', () => {
  it('meldet sich als Willi vom Sägewerk einmal für den ganzen Vorgang', () => {
    const { s, c } = wagonsAtSaw();
    startWork(s, c.id);
    expect(unloadingCalls(s)).toHaveLength(0);
    run(s, 5);
    const [call] = unloadingCalls(s);
    expect(unloadingCalls(s)).toHaveLength(1);
    expect(call.radio).toMatchObject({
      role: 'industry',
      speaker: 'willi-boettcher',
    });
    expect(call.message).toContain('3 Wagen');
    expect(voiceText(call.radio!.line, 'willi-boettcher', 'standard')).toBe(
      'Hier Willi vom Sägewerk. Wir fangen jetzt mit dem Abladen an.',
    );
    run(s, 60);
    expect(unloadingCalls(s)).toHaveLength(1);
  });

  it('meldet nichts, solange die Entladung blockiert ist', () => {
    const { s, c } = wagonsAtSaw();
    const store = storeState(s, 'saw', 'Stückgut')!;
    const free = store.amount;
    store.amount = 1e9;
    startWork(s, c.id);
    run(s, 30);
    expect(unloadingCalls(s)).toHaveLength(0);
    store.amount = free;
    run(s, 2);
    expect(unloadingCalls(s)).toHaveLength(1);
  });

  it('meldet einen geladenen laufenden Vorgang nicht erneut', () => {
    const { s, c } = wagonsAtSaw();
    startWork(s, c.id);
    run(s, 10);
    const loaded = validateSave(structuredClone(s));
    run(loaded, 30);
    expect(unloadingCalls(loaded)).toHaveLength(1);
  });
});
