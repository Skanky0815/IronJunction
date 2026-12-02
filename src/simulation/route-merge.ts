import type { Leg, Network } from '../shared/types';
import type { RouteOption } from './detected-routes';
import { groupMainForGround, trainMainForGround } from './interlocking-system';

function sameLeg(a: Leg, b: Leg) {
  return a.edgeId === b.edgeId && a.direction === b.direction;
}

function endsWith(path: Leg[], tail: Leg[]) {
  const offset = path.length - tail.length;
  return offset >= 0 && tail.every((leg, i) => sameLeg(leg, path[offset + i]));
}

function mergeJoint(options: RouteOption[], o: RouteOption, mainId: string) {
  if (o.shuntOnly) return false;
  const main = options.find(
    (m) =>
      m.signalId === mainId &&
      m.path.length === o.path.length &&
      endsWith(m.path, o.path),
  );
  if (main) main.partnerSignalId = o.signalId;
  return !!main;
}

function mergeGroup(options: RouteOption[], o: RouteOption, mainId: string) {
  const covered = options.filter(
    (m) => m.signalId === mainId && endsWith(o.path, m.path),
  );
  if (covered.length) o.partnerSignalId = mainId;
  return covered;
}

export function mergeStationRoutes(network: Network, options: RouteOption[]) {
  const hidden = new Set<RouteOption>();
  for (const o of options) {
    const signal = network.signals.find((sig) => sig.id === o.signalId)!;
    const joint = trainMainForGround(network, signal);
    if (joint && mergeJoint(options, o, joint.id)) hidden.add(o);
    const group = groupMainForGround(network, signal);
    if (group) for (const m of mergeGroup(options, o, group.id)) hidden.add(m);
  }
  return options.filter((o) => !hidden.has(o));
}
