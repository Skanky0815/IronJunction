import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { lineStatus } from '../../src/simulation/line-blocks';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';
import type { GameState } from '../../src/shared/types';

const calls = (s: GameState) =>
  s.events.filter(
    (e) => e.radio?.role === 'dispatcher' && e.message.endsWith('wieder frei.'),
  );

it.each([
  ['lindenau', 'Lindenau', 'east', 'N'],
  ['westhafen', 'Westhafen', 'west', 'A'],
])(
  'meldet den tatsächlichen Rückblock aus %s genau einmal und übersteht Speichern',
  (neighbourId, name, lineId, signalId) => {
    const state = loadingWorld();
    applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(state, {
      type: 'departTransfer',
      consistId: state.consists[0].id,
      neighbourId,
    });
    runUntil(state, (s) => s.transfers.trips[0]?.phase === 'departed', 200000);
    expect(calls(state)).toHaveLength(0);
    const train = lineStatus(state, lineId).trains[0];
    runUntil(state, () => train.position > 1000, 200000);
    expect(lineStatus(state, lineId).state).toBe('line');
    expect(calls(state)).toHaveLength(0);
    const loaded = validateSave(JSON.parse(JSON.stringify(state)));
    runUntil(loaded, (s) => lineStatus(s, lineId).trains.length === 0, 200000);
    expect(lineStatus(loaded, lineId).state).toBe('free');
    expect(lineStatus(loaded, lineId).direction).toBe('outbound');
    expect(calls(loaded)).toHaveLength(1);
    expect(calls(loaded)[0]).toMatchObject({
      kind: 'success',
      message: `Hier ${name}, Strecke ${name}–Falkenried wieder frei.`,
      radio: {
        role: 'dispatcher',
        from: expect.stringMatching(new RegExp(` · Fdl ${name}$`)),
        speaker: expect.any(String),
        targets: [{ kind: 'signal', id: signalId }],
      },
    });
    expect(
      loaded.events.some((e) => e.message.startsWith('Rückblock von ')),
    ).toBe(false);
    expect(
      loaded.events.some(
        (e) =>
          e.message.startsWith('Rückmeldung:') &&
          e.message.includes(`in ${name} angekommen.`),
      ),
    ).toBe(true);
    const again = validateSave(JSON.parse(JSON.stringify(loaded)));
    for (let i = 0; i < 20; i++) tick(again);
    expect(calls(again)).toHaveLength(1);
  },
);
