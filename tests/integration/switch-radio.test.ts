import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { routeEndDistance } from '../../src/simulation/detected-routes';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { voiceText } from '../../src/shared/voice-lines';

const calls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'switch-wrong');

function run(s: GameState, ticks: number) {
  for (let i = 0; i < ticks; i++) tick(s);
}

const point = (s: GameState, id: string) =>
  s.network.switches.find((sw) => sw.id === id)!;

function atMineLead(mode: 'automatic' | 'manual') {
  const s = createWorld();
  s.paused = false;
  applyCommand(s, { type: 'interlockingMode', mode });
  const c = s.consists[0];
  c.path = [{ edgeId: 'mineLead', direction: 1 }];
  c.head = routeEndDistance(s.network, c.path[0]);
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [
      {
        kind: 'drive',
        edgeId: 'mineSiding',
        distance: 150,
        label: 'Schotterwerk-Anschluss',
      },
    ],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  return s;
}

describe('Funkruf bei falsch liegender Weiche', () => {
  it.each(['automatic', 'manual'] as const)(
    'meldet eine falsche Handweiche im Rangierauftrag genau einmal (%s)',
    (mode) => {
      const s = atMineLead(mode);
      const sw = point(s, 'W11');
      expect(sw.active).toBe('mine');
      run(s, 400);
      expect(calls(s)).toHaveLength(1);
      const [call] = calls(s);
      expect(call.radio).toMatchObject({ role: 'driver' });
      expect(call.radio!.line!.vars).toEqual({
        switch: 'W11',
        position: sw.branches[0] === 'mineSiding' ? 'straight' : 'branch',
      });
      expect(
        voiceText(call.radio!.line, call.radio!.speaker, 'falkenried'),
      ).toContain('Weiche W11 liegt noch falsch');
      const loaded = validateSave(structuredClone(s));
      run(loaded, 400);
      expect(calls(loaded)).toHaveLength(1);
      s.paused = true;
      run(s, 10);
      s.paused = false;
      run(s, 10);
      expect(calls(s)).toHaveLength(1);
      applyCommand(s, { type: 'switch', switchId: 'W19' });
      run(s, 40);
      expect(calls(s)).toHaveLength(1);
      applyCommand(s, { type: 'switch', switchId: 'W11' });
      for (let i = 0; i < 20000 && s.shunting[0].status !== 'done'; i++)
        tick(s);
      expect(s.shunting[0].status).toBe('done');
      expect(calls(s)).toHaveLength(1);
    },
  );

  it('funkt nicht bei einem Halt zeigenden Signal', () => {
    const s = createWorld();
    s.paused = false;
    applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
    const c = s.consists[0];
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g4',
      distance: 200,
    });
    run(s, 400);
    expect(c.status).toContain('Wartet vor Signal');
    expect(calls(s)).toHaveLength(0);
  });
});
