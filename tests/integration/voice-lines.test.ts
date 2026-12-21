import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { voiceText } from '../../src/shared/voice-lines';
import { syncCargoVehicle } from '../../src/simulation/cargo';
import { updateTransports } from '../../src/simulation/economy-transport';

function sawWithEmptyWagons(ready: boolean) {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = s.network.edges.saw.geometry.length - 15;
  if (ready) {
    s.orders = s.orders.filter((o) => !c.vehicleIds.includes(o.vehicleId));
    for (const id of c.vehicleIds) {
      s.vehicles[id].load = 0;
      syncCargoVehicle(s.vehicles[id], null);
    }
    updateTransports(s);
  }
  s.time = 9 * 3600 - 2;
  s.paused = false;
  return s;
}

const shiftCalls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'shift-start');

describe('Persönliche Funksprüche mit Sprachfärbung', () => {
  it('lets the sawmill master greet the shift once when wagons wait', () => {
    const s = sawWithEmptyWagons(true);
    for (let i = 0; i < 400; i++) tick(s);
    expect(shiftCalls(s)).toHaveLength(1);
    const [call] = shiftCalls(s);
    expect(call.radio).toMatchObject({
      role: 'industry',
      speaker: 'willi-boettcher',
      from: 'Willi Böttcher · Sägewerk',
    });
    expect(call.message).toBe(
      'Hier Sägewerk. Bei uns stehen drei leere Wagen zur Abholung bereit.',
    );
    const line = call.radio!.line;
    expect(voiceText(line, 'willi-boettcher', 'falkenried')).toBe(
      'Morjen! Hier Sägewerk. Bei uns stehen noch drei Leere von der letzten Schicht. Wenn de Luft hast, hol se ab.',
    );
    expect(voiceText(line, 'willi-boettcher', 'standard')).toContain(
      'drei leere Wagen',
    );
    const saved = createWorld();
    saved.events.push({ ...call, id: saved.nextId++ });
    expect(validateSave(saved).events.at(-1)).toEqual(saved.events.at(-1));
  });

  it('stays silent at shift start without waiting wagons', () => {
    const s = sawWithEmptyWagons(false);
    for (let i = 0; i < 400; i++) tick(s);
    expect(shiftCalls(s)).toHaveLength(0);
  });

  it('voices the start of a shunting order with the same facts in both variants', () => {
    const s = createWorld();
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [
        {
          kind: 'couple',
          wagonIds: ['wagen-01', 'wagen-02'],
          label: 'Om 41201',
        },
        { kind: 'drive', edgeId: 'g4', distance: 200, label: 'Gleis 5' },
      ],
    });
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    s.paused = false;
    tick(s);
    const call = s.events.find((e) => e.radio?.line?.id === 'shunt-start')!;
    expect(call.message).toBe('Beginne mit dem Rangierauftrag, Ziel: Gleis 5.');
    const line = call.radio!.line;
    const regional = voiceText(line, 'otto-krueger', 'falkenried')!;
    const standard = voiceText(line, 'otto-krueger', 'standard')!;
    expect(regional).toMatch(/^Ick fang jetzt an, Ziel: Gleis 5\./);
    expect(regional).toContain('Die zwee leeren Wagen hol ick zuerst.');
    expect(standard).toContain('Ziel: Gleis 5');
    expect(standard).toContain('Zuerst hole ich die beiden leeren Wagen.');
  });

  it('keeps neighbour, route and sender when the dialect changes', () => {
    const line = {
      id: 'block-free' as const,
      vars: { neighbour: 'Lindenau', route: 'Strecke Lindenau–Falkenried' },
    };
    for (const dialect of ['standard', 'falkenried'] as const)
      expect(voiceText(line, 'friedrich-lehmann', dialect)).toContain(
        'Strecke Lindenau–Falkenried',
      );
    expect(voiceText(undefined, 'otto-krueger', 'falkenried')).toBeNull();
  });
});
