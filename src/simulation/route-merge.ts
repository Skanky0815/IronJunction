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

function sharedLegs(main: RouteOption, ground: RouteOption) {
  if (!ground.shuntOnly) return main.path;
  const end = main.path.findIndex((leg) => sameLeg(leg, ground.path.at(-1)!));
  return end < 0 ? main.path : main.path.slice(0, end + 1);
}

function sharedPath(main: RouteOption, ground: RouteOption) {
  const path = sharedLegs(main, ground);
  return (
    path.length === ground.path.length &&
    endsWith(path, ground.path) &&
    main.points.length === ground.points.length
  );
}

function mergeJoint(options: RouteOption[], o: RouteOption, mainId: string) {
  const main = options.find((m) => m.signalId === mainId && sharedPath(m, o));
  if (main) {
    main.partnerSignalId = o.signalId;
    if (o.shuntOnly) main.shuntRoute = o;
  }
  return !!main;
}

function mergeGroup(options: RouteOption[], o: RouteOption, mainId: string) {
  const covered = options.filter(
    (m) => m.signalId === mainId && endsWith(o.path, sharedLegs(m, o)),
  );
  if (covered.length) o.partnerSignalId = mainId;
  return covered.filter((main) =>
    main.points.every((p) =>
      o.points.some((q) => q.switchId === p.switchId && q.branch === p.branch),
    ),
  );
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
