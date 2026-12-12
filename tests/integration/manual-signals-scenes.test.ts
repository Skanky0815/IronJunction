import { describe, expect, it } from 'vitest';
import type { GameState, Network, Signal } from '../../src/shared/types';
import { createWorld, networkState } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import {
  detectRoute,
  routeCatalog,
  type RouteOption,
} from '../../src/simulation/detected-routes';
import {
  signalAspect,
  signalHasRoute,
  switchLockReason,
} from '../../src/simulation/signalling';
import {
  signalControlsMovement,
  signalStations,
} from '../../src/simulation/interlocking-system';
import { testLevels } from '../../src/test-levels/levels';
import { parked } from '../../src/test-levels/kit';
import { expressGoodsWagon } from '../../src/simulation/express-goods';

const scenes = [{ id: 'Falkenried', build: createWorld }, ...testLevels()];

function emptyScene(network: Network) {
  const s = networkState(structuredClone(network), {}, []);
  for (const signal of s.network.signals)
    if (!signal.blockPost && signal.kind !== 'distant')
      lever(s, signal.id, false);
  return s;
}

function lever(s: GameState, signalId: string, enabled = true) {
  applyCommand(s, { type: 'signal', signalId, enabled });
}

function aspect(s: GameState, id: string, clear: boolean) {
  expect(
    signalAspect(s, id) !== 'halt',
    id + ' · ' + s.events.at(-1)?.message,
  ).toBe(clear);
  for (const distant of s.network.signals.filter((x) => x.distantFor === id))
    expect(signalAspect(s, distant.id), distant.id).toBe(
      clear ? 'proceed' : 'halt',
    );
}

function checkBlock(s: GameState, signal: Signal) {
  const postId = signal.blockPost!;
  const line = s.network.lines.find((l) =>
    l.edges.includes(signal.position.edgeId),
  );
  if (line)
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: line.id,
      direction: signal.position.direction === 1 ? 'outbound' : 'inbound',
    });
  applyCommand(s, { type: 'blockPostMode', postId, automatic: false });
  aspect(s, signal.id, false);
  lever(s, signal.id);
  aspect(s, signal.id, true);
  lever(s, signal.id, false);
  aspect(s, signal.id, false);
  expect(s.preparedRoutes).toHaveLength(0);
}

function checkSignal(network: Network, signal: Signal) {
  const s = emptyScene(network);
  const own = s.network.signals.find((x) => x.id === signal.id)!;
  const sites = signalStations(s.network).filter(
    (site) =>
      site.mainSignalId === signal.id ||
      site.shuntSignalIds.includes(signal.id) ||
      site.distantSignalIds.includes(signal.id),
  );
  expect(sites).toHaveLength(1);
  expect(signalControlsMovement(network, signal, 'train')).toBe(
    signal.kind === 'semaphore' ||
      (signal.kind === 'ground' && !signal.trainControlledBy),
  );
  expect(signalControlsMovement(network, signal, 'shunt')).toBe(
    signal.kind === 'ground',
  );
  if (signal.blockPost) return checkBlock(s, signal);
  const previous = own.enabled;
  lever(s, signal.id, !previous);
  expect(s.events.at(-1)?.kind).toBe('warning');
  expect(own.enabled).toBe(previous);
  expect(signalHasRoute(s, signal.id)).toBe(false);
  if (signal.kind === 'distant')
    expect(sites[0].mainSignalId).toBe(signal.distantFor);
  else aspect(s, signal.id, false);
}

function align(s: GameState, points: RouteOption['points']) {
  for (const { switchId, branch } of points) {
    const sw = s.network.switches.find((x) => x.id === switchId)!;
    if (sw.active !== branch) applyCommand(s, { type: 'switch', switchId });
    expect(sw.active, switchId).toBe(branch);
  }
}

function lock(s: GameState, route: RouteOption) {
  align(s, route.points);
  const detected = detectRoute(s, route.signalId);
  expect(detected?.path).toEqual(route.path);
  align(s, detected!.reservation.flankSwitches);
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: route.signalId,
    expectedEdgeId: route.edgeId,
  });
  expect(s.preparedRoutes, s.events.at(-1)?.message).toHaveLength(1);
  const p = s.preparedRoutes[0];
  expect(p.path).toEqual(route.path);
  expect(p.usedBy).toBeUndefined();
  for (const point of route.points)
    expect(switchLockReason(s, point.switchId)).toBeTruthy();
  aspect(s, route.signalId, false);
  return p;
}

function checkRoute(network: Network, route: RouteOption) {
  const s = emptyScene(network);
  const p = lock(s, route);
  const source = network.signals.find((x) => x.id === route.signalId)!;
  const main = source.kind === 'semaphore' ? source.id : route.partnerSignalId;
  const ground =
    source.kind === 'ground'
      ? source.id
      : network.signals.find((x) => x.trainControlledBy === source.id)?.id;
  if (main && ground) {
    aspect(s, main, false);
    aspect(s, ground, false);
    lever(s, main);
    aspect(s, main, false);
    expect(s.events.at(-1)?.kind).toBe('warning');
  }
  if (ground) {
    lever(s, ground);
    aspect(s, ground, true);
    if (main) aspect(s, main, false);
  }
  if (main) {
    lever(s, main);
    aspect(s, main, true);
    if (ground) {
      lever(s, ground, false);
      expect(s.events.at(-1)?.kind).toBe('warning');
      expect(s.network.signals.find((x) => x.id === ground)?.enabled).toBe(
        true,
      );
    }
    lever(s, main, false);
    aspect(s, main, false);
  }
  if (ground) lever(s, ground, false);
  applyCommand(s, { type: 'releasePreparedRoute', routeId: p.id });
  expect(s.preparedRoutes).toHaveLength(0);
  aspect(s, source.id, false);
  for (const point of route.points)
    expect(switchLockReason(s, point.switchId)).toBeNull();
}

function checkOccupied(network: Network, route: RouteOption, ground: Signal) {
  const s = emptyScene(network);
  const { edgeId, direction } = route.path.at(-1)!;
  const wagon = expressGoodsWagon();
  const coupling = route.distance - direction * 20;
  const length = network.edges[edgeId].geometry.length;
  const head = (direction === 1 ? coupling : length - coupling) + wagon.length;
  const stock = parked('stock', [wagon.id], edgeId, head, 'Abgestellt');
  stock.path[0].direction = direction;
  s.vehicles[wagon.id] = wagon;
  s.consists.push(stock);
  expect(route.partnerSignalId).toBe(ground.id);
  const p = lock(s, route);
  expect(p.distance).toBeCloseTo(coupling, 6);
  lever(s, ground.id);
  aspect(s, ground.id, true);
  lever(s, route.signalId);
  expect(s.events.at(-1)?.kind).toBe('warning');
  aspect(s, route.signalId, false);
  aspect(s, ground.id, true);
}

for (const scene of scenes) {
  const { network } = scene.build();
  if (!network.signals.length) {
    it.skip(scene.id + ' · keine Signale', () => {});
    continue;
  }
  describe(scene.id, () => {
    const routes = network.interlockings.flatMap((box) =>
      routeCatalog(network, box.id),
    );
    it('enthält eindeutige Signal- und Fahrstraßenkennungen', () => {
      expect(new Set(network.signals.map((x) => x.id)).size).toBe(
        network.signals.length,
      );
      expect(new Set(routes.map((x) => x.id)).size).toBe(routes.length);
    });
    for (const sig of network.signals)
      it('Signal ' + sig.id, () => checkSignal(network, sig));
    for (const route of routes) {
      it('Fahrweg ' + route.id, () => checkRoute(network, route));
      const ground = network.signals.find(
        (sig) => sig.trainControlledBy === route.signalId,
      );
      if (
        ground &&
        network.stations?.some((st) => st.trackIds.includes(route.edgeId))
      )
        it('Ziel belegt ' + route.id, () =>
          checkOccupied(network, route, ground),
        );
    }
  });
}
