import { describe, expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { routeCatalog } from '../../src/simulation/detected-routes';
import {
  signalAspect,
  signalLocked,
  switchLockReason,
} from '../../src/simulation/signalling';
import { locate, occupancy } from '../../src/simulation/track';
import { advanceTo, signalNetwork } from '../helpers/signal-network';

describe.each([1, -1] as const)(
  'Manuelle Signalstelle in Richtung %i',
  (direction) => {
    it('sichert genau einen Weg und hält beide Hebel zunächst auf Halt', () => {
      const { s, c, main, ground, point, box, track, lock, pull, drive, at } =
        signalNetwork(direction);
      expect(
        routeCatalog(s.network, box).filter((r) => r.edgeId === track),
      ).toMatchObject([{ signalId: main, partnerSignalId: ground }]);
      lock();
      expect(s.preparedRoutes).toHaveLength(1);
      expect(switchLockReason(s, point)).toBeTruthy();
      pull(main);
      expect(signalAspect(s, main)).toBe('halt');
      expect(signalAspect(s, ground)).toBe('halt');
      applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
      drive();
      advanceTo(s, () => !!c.signalWait && c.target === null);
      expect(c.head).toBeCloseTo(110);
      pull(ground);
      for (let i = 0; i < 60; i++) tick(s);
      expect(c.speed).toBe(0);
      expect(signalAspect(s, main)).toBe('halt');
      pull(main);
      pull(ground, false);
      expect(signalAspect(s, main)).toBe('proceed');
      expect(s.network.signals.find((x) => x.id === ground)?.enabled).toBe(
        true,
      );
      advanceTo(s, () => c.head > 121);
      expect(signalAspect(s, main)).toBe('proceed');
      expect(signalLocked(s, main)).toBe(true);
      advanceTo(s, () => !c.journey);
      expect(locate(s.network, c.path, c.head)).toMatchObject(at(track, 160));
      expect(signalLocked(s, main)).toBe(false);
      expect(s.preparedRoutes[0].usedBy).toBe(c.id);
      pull(ground, false);
      expect(s.events.at(-1)?.message).toContain('verschlossen');
      pull(main, false);
      expect(signalAspect(s, main)).toBe('halt');
      expect(signalAspect(s, ground)).toBe('proceed');
      pull(ground, false);
      expect(signalAspect(s, ground)).toBe('halt');
      expect(switchLockReason(s, point)).toBeTruthy();
      applyCommand(s, {
        type: 'releasePreparedRoute',
        routeId: s.preparedRoutes[0].id,
      });
      expect(switchLockReason(s, point)).toBeNull();
    });

    it('verwirft eine veraltete Zielwahl und sichert danach den Abzweig', () => {
      const { s, c, main, ground, point, side, at, lock, pull } =
        signalNetwork(direction);
      applyCommand(s, { type: 'switch', switchId: point });
      lock();
      expect(s.preparedRoutes).toHaveLength(0);
      applyCommand(s, {
        type: 'lockDetectedRoute',
        signalId: main,
        expectedEdgeId: side,
      });
      pull(ground);
      pull(main);
      expect(signalAspect(s, main)).toBe('diverging');
      applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
      applyCommand(s, {
        type: 'driveTo',
        consistId: c.id,
        edgeId: side,
        distance: at(side, 160).distance,
      });
      advanceTo(s, () => !c.journey);
      const front = locate(s.network, c.path, c.head);
      expect(front.edgeId).toBe(side);
      expect(front.distance).toBeCloseTo(at(side, 160).distance);
      expect(signalAspect(s, main)).toBe('diverging');
      applyCommand(s, {
        type: 'signal',
        signalId: main,
        hp: 1,
        enabled: false,
      });
      expect(signalAspect(s, main)).toBe('diverging');
      applyCommand(s, {
        type: 'signal',
        signalId: main,
        hp: 2,
        enabled: false,
      });
      expect(signalAspect(s, main)).toBe('halt');
    });

    it('hält eine Zugfahrt auch nach dem Ziehen des Sperrsignals vor dem belegten Gleis', () => {
      const { s, c, main, ground, lock, pull, drive } = signalNetwork(
        direction,
        'target',
      );
      lock();
      pull(ground);
      pull(main);
      applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
      drive();
      advanceTo(s, () => c.target === null && c.signalWait?.signalId === main);
      expect(c.head).toBeCloseTo(110);
      expect(c.journey).toBeDefined();
      expect(s.preparedRoutes[0].usedBy).toBeUndefined();
    });

    it('erlaubt nur die Annäherung an die erste Kupplung im Zielblock', () => {
      const { s, c, main, ground, track, lock, pull, drive, at } =
        signalNetwork(direction, 'target');
      lock();
      expect(s.preparedRoutes).toHaveLength(1);
      pull(ground);
      pull(main);
      expect(signalAspect(s, main)).toBe('halt');
      expect(signalAspect(s, ground)).toBe('proceed');
      pull(main, false);
      drive();
      advanceTo(s, () => !c.journey);
      expect(c.stopReason).toBe('occupied');
      expect(locate(s.network, c.path, c.head)).toMatchObject(at(track, 100));
      const [a, b] = occupancy(s);
      expect(Math.min(a.high, b.high) - Math.max(a.low, b.low)).toBeCloseTo(0);
    });

    it('weist ein Fahrzeug im Weichenbereich ohne Teilverriegelung ab', () => {
      const { s, lock, main, ground, pull } = signalNetwork(
        direction,
        'switch',
      );
      lock();
      expect(s.preparedRoutes).toHaveLength(0);
      expect(s.reservations).toHaveLength(0);
      pull(ground);
      expect(signalAspect(s, main)).toBe('halt');
      expect(signalAspect(s, ground)).toBe('halt');
    });
  },
);
