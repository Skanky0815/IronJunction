import { describe, expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import {
  signalAspect,
  switchLockReason,
} from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { advanceTo, signalNetwork } from '../helpers/signal-network';

describe.each([1, -1] as const)(
  'Automatisches Stellwerk in Richtung %i',
  (direction) => {
    it('stellt den Abzweig, hält vor dem Hauptsignal und löst den Weg nach der Fahrt selbst auf', () => {
      const { s, c, main, ground, pull, point, side, at } =
        signalNetwork(direction);
      applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
      applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
      pull(ground);
      const goal = at(side, 160);
      applyCommand(s, {
        type: 'driveTo',
        consistId: c.id,
        edgeId: side,
        distance: goal.distance,
      });
      advanceTo(s, () => c.target === null && c.signalWait?.signalId === main);
      expect(c.head).toBeCloseTo(110);
      expect(c.speed).toBe(0);
      pull(main);
      advanceTo(s, () => signalAspect(s, main) === 'diverging');
      expect(s.network.switches.find((sw) => sw.id === point)?.active).toBe(
        side,
      );
      expect(switchLockReason(s, point)).toBeTruthy();
      advanceTo(s, () => !c.journey);
      const front = locate(s.network, c.path, c.head);
      expect(front.edgeId).toBe(side);
      expect(front.distance).toBeCloseTo(goal.distance);
      expect(signalAspect(s, main)).toBe('halt');
      expect(switchLockReason(s, point)).toBeNull();
      expect(s.preparedRoutes).toHaveLength(0);
    });

    it('rangiert bei belegtem Ziel bis an die Kupplung ohne Zugfreigabe', () => {
      const { s, c, main, ground, pull, drive, track, at } = signalNetwork(
        direction,
        'target',
      );
      applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
      pull(ground);
      pull(main);
      drive();
      advanceTo(s, () => signalAspect(s, ground) === 'proceed');
      expect(signalAspect(s, main)).toBe('halt');
      advanceTo(s, () => !c.journey);
      expect(c.stopReason).toBe('occupied');
      expect(locate(s.network, c.path, c.head)).toMatchObject(at(track, 100));
    });
  },
);
