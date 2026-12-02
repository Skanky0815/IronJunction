import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest() {
  const s = createWorld();
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const west = (s: GameState) => s.lineBlocks.find((l) => l.id === 'west')!;

describe('Nachbarbahnhöfe', () => {
  it('nimmt einen Zug nur mit freiem Gleis an und meldet ihn zurück', () => {
    const s = clearWest();
    const full = s.time + 900;
    west(s).arrivals = [1, 2, 3].map((i) => ({
      label: `Zug ${i}`,
      until: full,
    }));
    configureThrough(s, 'express', true, 1800);
    runUntil(
      s,
      (s) => s.express!.waitReason.includes('Westhafen nimmt D 102 nicht an'),
      40000,
    );
    const c = s.consists.find((c) => c.id === 'schnellzug')!;
    expect(c.speed).toBe(0);
    expect(west(s).accepted).toEqual([]);
    runUntil(s, (s) => west(s).accepted.includes('schnellzug'), 40000);
    expect(s.time).toBeGreaterThanOrEqual(full);
    expect(
      s.events.some((e) =>
        e.message.includes('Falkenried bietet D 102 an, Westhafen nimmt an.'),
      ),
    ).toBe(true);
    runUntil(s, (s) => s.express!.completedVisits === 1, 40000);
    expect(west(s).accepted).toEqual(['schnellzug']);
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => west(s).arrivals.length === 1, 40000);
    expect(west(s).accepted).toEqual([]);
    expect(
      s.events.some((e) => e.message.includes('in Westhafen angekommen')),
    ).toBe(true);
  });

  it('weist überbelegte Nachbarbahnhöfe im Spielstand ab', () => {
    const s = createWorld();
    const tampered = structuredClone(s);
    tampered.lineBlocks[0].arrivals = [1, 2, 3].map((i) => ({
      label: `Zug ${i}`,
      until: s.time + 60,
    }));
    expect(() => validateSave(tampered)).toThrow('Ungültiger Nachbarbahnhof.');
  });
});
