import { describe, expect, it } from 'vitest';
import { signalNetwork } from '../helpers/signal-network';
import { createGame } from '../../src/simulation/fixed-timetable';
import { applyCommand } from '../../src/simulation/engine';
import { availablePlatform } from '../../src/simulation/train-goals';
import { voiceText } from '../../src/shared/voice-lines';

function approach(
  direction: 1 | -1,
  problem: 'length' | 'exit' | 'platform' | 'none',
) {
  const scene = signalNetwork(direction);
  const { s, c, track, side, at } = scene;
  const game = createGame();
  const marker = s.network.stopMarkers.find(
    (m) => m.position.edgeId === track,
  )!;
  if (problem === 'length') marker.position = at(track, 6);
  if (problem === 'platform') marker.platform = false;
  s.network.isolatedServiceLevel = game.levelId;
  s.network.portals = structuredClone(game.network.portals);
  const outbound = direction === 1 ? 'east' : 'west';
  for (const portal of s.network.portals) {
    const edge = problem === 'exit' ? side : track;
    portal.position =
      portal.id === outbound
        ? at(edge, 200)
        : { ...at(c.path[0].edgeId, 0), direction: direction === 1 ? -1 : 1 };
  }
  c.train = { category: 'P', number: 802 };
  c.movementMode = 'train';
  s.passenger = {
    ...game.passenger!,
    consistId: c.id,
    direction: direction === 1 ? 'eastbound' : 'westbound',
    phase: 'approaching',
  };
  return scene;
}

describe.each([1, -1] as const)(
  'Zugauftrag auf umbenannten Gleisen in Richtung %i',
  (direction) => {
    it.each([
      ['platform', 'keinen Bahnsteig'],
      ['length', 'zu lang'],
      ['exit', 'nicht weiter'],
    ] as const)(
      'meldet %s beim Verriegeln ohne selbst ein Signal zu ziehen',
      (problem, message) => {
        const { s, lock, track, main } = approach(direction, problem);
        lock();
        expect(s.preparedRoutes).toHaveLength(1);
        const calls = s.events.filter(
          (e) => e.radio?.line?.id === 'route-mismatch',
        );
        expect(calls).toHaveLength(1);
        const [call] = calls;
        expect(call.message).toContain(message);
        expect(call.message).toContain(s.network.edges[track].name);
        expect(call.radio?.line?.vars.reason).toBe(problem);
        expect(
          voiceText(call.radio?.line, call.radio?.speaker, 'falkenried'),
        ).toContain('P 802');
        expect(s.network.signals.find((sig) => sig.id === main)?.enabled).toBe(
          false,
        );
      },
    );
    it('meldet einen passenden Weg bei Halt nicht als Widerspruch', () => {
      const { s, lock } = approach(direction, 'none');
      lock();
      expect(s.preparedRoutes).toHaveLength(1);
      expect(s.events.some((e) => e.radio?.line?.id === 'route-mismatch')).toBe(
        false,
      );
    });
    it.each(['platform', 'length', 'exit', 'none'] as const)(
      'prüft bei automatischer Zielwahl %s',
      (problem) => {
        const { s, c, side, track } = approach(direction, problem);
        applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
        const target = availablePlatform(
          s,
          c,
          'passenger',
          s.passenger!.direction,
        );
        expect(target?.position.edgeId).toBe(
          problem === 'none' ? track : problem === 'exit' ? side : undefined,
        );
      },
    );
  },
);
