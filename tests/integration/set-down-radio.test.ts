import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { requestFreight } from '../../src/simulation/freight';
import { validateSave } from '../../src/persistence/save';
import { voiceText } from '../../src/shared/voice-lines';
import { runUntil } from '../helpers/scenario';

const calls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'wagons-set-down');

describe('Funkmeldung über abgesetzte Wagen', () => {
  it('meldet den abgeschlossenen Absetzvorgang der Übergabe einmal', () => {
    const s = loadingWorld();
    parkShunterInShed(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    requestFreight(s);
    const wagons = s.freight!.incomingIds.length;
    expect(wagons).toBeGreaterThan(1);
    runUntil(s, (x) => x.freight!.phase === 'clearingWest', 60000);
    expect(calls(s)).toHaveLength(1);
    const [call] = calls(s);
    expect(call.radio!.line!.vars).toMatchObject({
      train: expect.stringMatching(/^Üb \d+$/),
      count: String(wagons),
      track: expect.stringMatching(/^Gleis [3-5]$/),
      kind: 'wagons',
    });
    expect(
      voiceText(call.radio!.line, call.radio!.speaker, 'standard'),
    ).toMatch(/^Hier Üb \d+\. \S+ Wagen auf Gleis [3-5] abgesetzt\.$/);
    const loaded = validateSave(structuredClone(s));
    runUntil(loaded, (x) => x.freight!.phase === 'waiting', 80000);
    expect(calls(loaded)).toHaveLength(1);
  });
});
