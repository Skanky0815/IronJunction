import { describe, expect, it, vi } from 'vitest';
import type { GameState, Network, Signal } from '../../src/shared/types';
import { createWorld, networkState } from '../../src/simulation/world';
import { failures } from '../helpers/failures';
import { takeInboundPermission } from '../../src/simulation/line-blocks';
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
import { createGame } from '../../src/simulation/fixed-timetable';
import { availablePlatform } from '../../src/simulation/train-goals';
import { testLevels } from '../../src/test-levels/levels';
import { parked } from '../../src/test-levels/kit';
import { expressGoodsWagon } from '../../src/simulation/express-goods';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { KW_LINE } from '../../src/simulation/kleinwalde-line';

vi.mock('../../src/simulation/world', async (importOriginal) => {
  const { cachedWorld } = await import('../helpers/cached-world');
  return cachedWorld(await importOriginal());
});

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
  if (line && signal.position.direction === -1)
    takeInboundPermission(s, line.id);
  else if (line)
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: line.id,
      direction: 'outbound',
    });
  aspect(s, signal.id, true);
  lever(s, signal.id, false);
  expect(s.events.at(-1)?.kind).toBe('warning');
  aspect(s, signal.id, true);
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
      (signal.kind === 'ground' &&
        !signal.trainControlledBy &&
        !signal.shuntOnly),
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

function admitKleinwaldeDeparture(s: GameState) {
  const loco = kleinwalde().vehicles['t11-01'];
  const head = s.network.edges.platform.geometry.length - 90;
  const train = parked('departure', [loco.id], 'platform', head, 'Bereit');
  train.path[0].direction = -1;
  train.movementMode = 'train';
  s.vehicles[loco.id] = loco;
  s.consists.push(train);
  applyCommand(s, {
    type: 'offerService',
    lineId: KW_LINE,
    consistId: train.id,
    visit: 1,
  });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: KW_LINE,
    direction: 'outbound',
  });
}

function checkRoute(network: Network, route: RouteOption) {
  const s = emptyScene(network);
  if (
    route.signalId === 'P' &&
    network.lines.some((line) => line.id === KW_LINE)
  )
    admitKleinwaldeDeparture(s);
  else {
    const line = network.lines.find((l) => l.edges.includes(route.edgeId));
    if (line && route.path.at(-1)?.direction === 1 && !route.shuntOnly)
      applyCommand(s, {
        type: 'requestLinePermission',
        lineId: line.id,
        direction: 'outbound',
      });
  }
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

function parkTarget(s: GameState, route: RouteOption) {
  const { network } = s;
  const { edgeId, direction } = route.path.at(-1)!;
  const wagon = expressGoodsWagon();
  const coupling = route.distance - direction * 20;
  const length = network.edges[edgeId].geometry.length;
  const head = (direction === 1 ? coupling : length - coupling) + wagon.length;
  const stock = parked('stock', [wagon.id], edgeId, head, 'Abgestellt');
  stock.path[0].direction = direction;
  s.vehicles[wagon.id] = wagon;
  s.consists.push(stock);
  return coupling;
}

function checkOccupied(network: Network, route: RouteOption, ground: Signal) {
  const s = emptyScene(network);
  const coupling = parkTarget(s, route);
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

function automaticRoute(
  network: Network,
  route: RouteOption,
  routes: RouteOption[],
  occupied = false,
) {
  const s = emptyScene(network);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  expect(s.interlockingMode).toBe('automatic');
  const { signalId, edgeId, distance } = route;
  if (occupied) parkTarget(s, route);
  const local = route.points.filter(
    (point) => network.switches.find((sw) => sw.id === point.switchId)?.hand,
  );
  align(s, local);
  for (const point of route.points) {
    const sw = s.network.switches.find((x) => x.id === point.switchId)!;
    if (!sw.hand && sw.active === point.branch)
      applyCommand(s, { type: 'switch', switchId: sw.id });
  }
  for (const sig of network.signals)
    if (sig.trainControlledBy === signalId) lever(s, sig.id);
  lever(s, signalId);
  aspect(s, signalId, false);
  const positions = () => s.network.switches.map((sw) => sw.active);
  const before = positions();
  applyCommand(s, { type: 'prepareRoute', signalId, edgeId, distance });
  if (occupied) {
    expect(s.events.at(-1)?.kind).toBe('warning');
    expect(s.preparedRoutes).toHaveLength(0);
    expect(s.reservations).toHaveLength(0);
    expect(positions()).toEqual(before);
    aspect(s, signalId, false);
    return;
  }
  expect(s.preparedRoutes, s.events.at(-1)?.message).toHaveLength(1);
  const p = s.preparedRoutes[0];
  const candidates = routes.filter(
    (r) =>
      r.signalId === signalId && r.edgeId === edgeId && r.distance === distance,
  );
  const selected = candidates.find(
    (r) =>
      r.path.length === p.path.length &&
      r.path.every(
        (leg, i) =>
          leg.edgeId === p.path[i].edgeId &&
          leg.direction === p.path[i].direction,
      ),
  );
  expect(selected, JSON.stringify(p.path)).toBeDefined();
  expect(p.distance).toBeCloseTo(distance, 6);
  aspect(s, signalId, true);
  for (const point of [...selected!.points, ...p.reservation.flankSwitches]) {
    expect(
      s.network.switches.find((sw) => sw.id === point.switchId)?.active,
    ).toBe(point.branch);
    expect(switchLockReason(s, point.switchId)).toBeTruthy();
  }
  applyCommand(s, { type: 'releasePreparedRoute', routeId: p.id });
  expect(s.preparedRoutes).toHaveLength(0);
  aspect(s, signalId, false);
  expect(
    s.network.switches.filter((sw) => switchLockReason(s, sw.id)),
  ).toHaveLength(0);
}

function sceneNetworks() {
  const groups = new Map<string, { ids: string[]; network: Network }>();
  for (const scene of scenes) {
    const { network } = scene.build();
    if (!network.signals.length) continue;
    const key = JSON.stringify(network);
    const group = groups.get(key);
    if (group) group.ids.push(scene.id);
    else groups.set(key, { ids: [scene.id], network });
  }
  return [...groups.values()];
}

function servesPassengers(network: Network) {
  return (
    network.stations?.[0]?.trackIds.some((id) =>
      network.stopMarkers.some((m) => m.platform && m.position.edgeId === id),
    ) &&
    ['west', 'east'].every((id) =>
      network.portals.some((portal) => portal.id === id),
    )
  );
}

function occupiedTargets(network: Network, routes: RouteOption[]) {
  return routes.flatMap((route) => {
    const ground = network.signals.find(
      (sig) => sig.trainControlledBy === route.signalId,
    );
    return ground &&
      network.stations?.some((st) => st.trackIds.includes(route.edgeId))
      ? [{ route, ground }]
      : [];
  });
}

const routeName = (route: RouteOption) => route.id;
const targetName = ({ route }: { route: RouteOption }) => route.id;

for (const { ids, network } of sceneNetworks()) {
  describe(ids.join(', '), () => {
    const routes = network.interlockings.flatMap((box) =>
      routeCatalog(network, box.id),
    );
    const occupied = occupiedTargets(network, routes);
    it('enthält eindeutige Signal- und Fahrstraßenkennungen', () => {
      expect(new Set(network.signals.map((x) => x.id)).size).toBe(
        network.signals.length,
      );
      expect(new Set(routes.map((x) => x.id)).size).toBe(routes.length);
    });
    it('zeigt im automatischen Stellwerk ohne Fahrweg keine Fahrt', () => {
      const s = networkState(structuredClone(network), {}, []);
      applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
      expect(s.interlockingMode).toBe('automatic');
      for (const sig of network.signals)
        if (!sig.blockPost && sig.kind !== 'distant') aspect(s, sig.id, false);
    });
    if (servesPassengers(network))
      it.each(['eastbound', 'westbound'] as const)(
        'findet einen erreichbaren Personenhalt mit Weiterfahrt %s',
        (direction) => {
          const game = createGame();
          const c = game.consists.find(
            (x) => x.id === game.passenger!.consistId,
          )!;
          const s = networkState(structuredClone(network), game.vehicles, [c]);
          applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
          const marker = availablePlatform(s, c, 'passenger', direction);
          expect(marker?.platform).toBe(true);
          expect(network.stations![0].trackIds).toContain(
            marker!.position.edgeId,
          );
        },
      );
    it('bedient jedes Signal', () => {
      expect(
        failures(
          network.signals,
          (sig) => sig.id,
          (sig) => checkSignal(network, sig),
        ),
      ).toEqual([]);
    });
    it('stellt jeden Fahrweg von Hand', () => {
      expect(
        failures(routes, routeName, (route) => checkRoute(network, route)),
      ).toEqual([]);
    });
    it('stellt jeden Fahrweg automatisch', () => {
      expect(
        failures(routes, routeName, (route) =>
          automaticRoute(network, route, routes),
        ),
      ).toEqual([]);
    });
    it('verweigert die Automatik bei belegtem Ziel', () => {
      expect(
        failures(occupied, targetName, ({ route }) =>
          automaticRoute(network, route, routes, true),
        ),
      ).toEqual([]);
    });
    it('gibt bei belegtem Ziel nur das Rangiersignal frei', () => {
      expect(
        failures(occupied, targetName, ({ route, ground }) =>
          checkOccupied(network, route, ground),
        ),
      ).toEqual([]);
    });
  });
}
