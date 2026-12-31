import type { Network, Signal, TrackPosition } from '../../src/shared/types';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { flankNeeds } from '../../src/simulation/flank-protection';
import {
  coupledPosition,
  coupledSwitch,
} from '../../src/shared/coupled-switches';
import { signalDesignation } from '../../src/shared/signal-labels';
import { switchNumber } from '../../src/shared/switch-labels';
import { sample } from '../../src/simulation/geometry';
import { interlockingConfiguration } from '../../src/simulation/interlocking-system';

const POINT_GAP = 20;
const JOINT_GAP = 10;

const find = (n: Network, id: string) => n.signals.find((s) => s.id === id);

function aheadOf(n: Network, { position }: Signal) {
  const length = n.edges[position.edgeId].geometry.length;
  return position.direction === 1
    ? length - position.distance
    : position.distance;
}

export function crowdedMains(n: Network) {
  return n.signals
    .filter((s) => s.kind === 'semaphore' && aheadOf(n, s) < POINT_GAP)
    .map((s) => s.id);
}

export function misplacedJoints(n: Network) {
  return n.signals.flatMap((s) => {
    const main = s.trainControlledBy && find(n, s.trainControlledBy);
    if (!main) return [];
    const { edgeId, distance, direction } = s.position;
    const lead = (main.position.distance - distance) * direction;
    const same =
      main.position.edgeId === edgeId && main.position.direction === direction;
    return same && lead > 0 && lead <= JOINT_GAP ? [] : [s.id];
  });
}

function heading(n: Network, { edgeId, distance, direction }: TrackPosition) {
  const { geometry } = n.edges[edgeId];
  const from = sample(geometry, Math.max(0, distance - 1));
  const to = sample(geometry, Math.min(geometry.length, distance + 1));
  return Math.sign(to.x - from.x) * direction;
}

export function strayPullOuts(n: Network) {
  return n.stopMarkers.flatMap((m) => {
    if (!m.pullOutSignal) return [];
    const s = find(n, m.pullOutSignal);
    const facing = s && heading(n, s.position) === -heading(n, m.position);
    return s?.kind === 'ground' && facing ? [] : [m.id];
  });
}

export function repeatedNames(n: Network) {
  const names = n.signals
    .filter((s) => s.kind !== 'distant')
    .map((s) => `${s.interlockingId} ${signalDesignation(n, s)}`);
  return names.filter((name, i) => names.indexOf(name) !== i);
}

export function leverNumbers(n: Network, boxId: string) {
  const { switches } = interlockingConfiguration(n, boxId)!;
  return [...new Set(switches.map((sw) => switchNumber(n, sw.id)))];
}

export function splitSlips(n: Network) {
  return n.switches.flatMap((sw) => {
    const partner = coupledSwitch(n, sw.id);
    return partner && switchNumber(n, partner.id) !== switchNumber(n, sw.id)
      ? [sw.id]
      : [];
  });
}

export function contradictingFlanks(n: Network) {
  return n.interlockings.flatMap((box) =>
    routeCatalog(n, box.id).flatMap((route) => {
      const wanted = new Map(route.points.map((p) => [p.switchId, p.branch]));
      return flankNeeds(n, route.path)
        .flatMap((need) => need.switches)
        .flatMap(({ switchId, branch }) => [
          { id: switchId, branch },
          coupledPosition(n, switchId, branch) ?? { id: switchId, branch },
        ])
        .filter(({ id, branch }) => (wanted.get(id) ?? branch) !== branch)
        .map(({ id }) => `${route.signalId} ${route.edgeId} ${id}`);
    }),
  );
}
