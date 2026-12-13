import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import {
  acceptTrain,
  neighbourLoad,
  neighbourOf,
  neighbourRefusal,
} from '../../src/simulation/neighbours';
import { tickLineBlocks } from '../../src/simulation/line-blocks';
import { trainLength, virtualLength } from '../../src/simulation/virtual-line';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function clearWest() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const west = (s: GameState) => s.lineBlocks.find((l) => l.id === 'west')!;

describe('Nachbarbahnhöfe', () => {
  it('nimmt einen Zug nur mit freiem Gleis an und meldet ihn zurück', () => {
    const s = clearWest();
    const full = s.time + 2400;
    west(s).arrivals = [1, 2, 3].map((i) => ({
      label: `Zug ${i}`,
      until: full,
    }));
    configureThrough(s, 'express', true, 1800);
    runUntil(
      s,
      (s) => s.express!.waitReason.includes('Westhafen nimmt D 102 nicht an'),
      80000,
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
    expect(c.train).toEqual({ category: 'D', number: 102 });
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => west(s).arrivals.length === 1, 40000);
    expect(west(s).arrivals[0].label).toBe('D 102');
    expect(west(s).accepted).toEqual([]);
    expect(
      s.events.some((e) => e.message.includes('in Westhafen angekommen')),
    ).toBe(true);
  });

  it('zählt jede Zusage in Lindenau auch nach Ankunft genau einmal', () => {
    const s = createWorld();
    const line = s.lineBlocks.find((l) => l.id === 'east')!;
    const { tracks } = neighbourOf(s.network, line.id);
    expect(tracks).toBeGreaterThanOrEqual(3);
    line.direction = 'outbound';
    for (const service of ['express', 'rapid', 'goods'] as const) {
      configureThrough(s, service, true, 1800);
      const consistId = s[service]!.consistId;
      const before = line.arrivals.length;
      expect(neighbourRefusal(s, line, consistId)).toBeNull();
      expect(acceptTrain(s, line, consistId)).toContain('Lindenau nimmt an');
      expect(neighbourLoad(line, s.time)).toBe(before + 1);
      line.trains.push({
        consistId,
        direction: 'outbound',
        speed: 0,
        position: virtualLength(s, line.id) + trainLength(s, consistId),
      });
      tickLineBlocks(s, 0.05, () => false);
      expect(line.accepted).toEqual([]);
      expect(line.arrivals).toHaveLength(before + 1);
      expect(line.arrivals.at(-1)?.until).toBe(s.time + 600);
      expect(neighbourLoad(line, s.time)).toBe(before + 1);
      s.time += 60;
    }
  });

  it('weist überbelegte Nachbarbahnhöfe im Spielstand ab', () => {
    const s = createWorld();
    const tampered = structuredClone(s);
    const line = tampered.lineBlocks.find((l) => l.id === 'east')!;
    const { tracks } = neighbourOf(s.network, line.id);
    line.arrivals = Array.from({ length: tracks + 1 }, (_, i) => ({
      label: `Zug ${i}`,
      until: s.time + 60,
    }));
    expect(() => validateSave(tampered)).toThrow('Ungültiger Nachbarbahnhof.');
  });
});
