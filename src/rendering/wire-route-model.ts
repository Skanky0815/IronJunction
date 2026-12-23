import { followUnderpass } from './wire-underpass';
import { turnoutPaths } from './wire-turnout-path';
import { wireBankSites } from './wire-bank-placement';
import { planRouteCrossings } from './wire-crossings';
import { trunkRoutes } from './wire-trunks';
import { trackReaches, trackScan } from './wire-track-scan';
import type { Scan } from './wire-track-scan';
import { laneProfile } from './wire-lane';
import type { Lane } from './wire-lane';
import { wireSleeperFootprints } from './wire-sleeper-clearance';
import type { SleeperFootprint } from './wire-sleeper-clearance';
import { outdoorTensionerRequired } from './wire-rules';
import type { Network, Point } from '../shared/types';
import {
  interlockingGroundBounds,
  interlockingWirePoint,
} from './interlocking-building-placement';
import { signalWirePlacement } from './signal-wire-placement';
import { mechanicalDriveModel } from './tracks/mechanical-drive-model';
import { turnoutDriveSide } from './tracks/turnout-anchors';
import { slipOfSwitch } from './tracks/slip/slip-map-frame';
import { slipDriveModel } from './tracks/slip/slip-map-equipment';
import { point, transform, withDefaultView } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { sample } from '../simulation/geometry';

export type WireRun = {
  kind: 'switch' | 'signal';
  id: string;
  boxId: string;
  points: Point[];
  bank: Point | null;
  bankYaw: number;
  length: number;
  display?: Vec3[][];
  baySegment: number;
  underpass?: number;
  ports: Vec3[];
};
type Target = Pick<WireRun, 'kind' | 'id' | 'ports'> & { approach: Point };

type Env = {
  tracks: Point[][];
  sleepers: SleeperFootprint[];
  paths: ReturnType<typeof turnoutPaths>;
  scan: Scan;
};
type Bounds = { x: number; y: number; width: number; height: number };

export function wireRuns(network: Network): WireRun[] {
  return withDefaultView(() => buildRuns(network));
}

function buildRuns(network: Network): WireRun[] {
  const tracks = trackWireSamples(network),
    sleepers = wireSleeperFootprints(network),
    reaches = trackReaches(network),
    scan = trackScan(tracks, reaches),
    paths = turnoutPaths(network, tracks);
  const runs = network.interlockings.flatMap((box) => {
    const source = interlockingWirePoint(network, box);
    const bounds = interlockingGroundBounds(network, box);
    const lane = laneProfile(
      source,
      corridorY(source, bounds, tracks, reaches),
      scan,
    );
    return boxRoutes(
      source,
      lane,
      box.id,
      wireTargets(network, box.id, box.switchIds),
      { tracks, sleepers, scan, paths },
    );
  });
  for (const run of runs) {
    const i = followUnderpass(network, run.id, run.points);
    if (i === undefined) continue;
    run.underpass = i;
    run.length = pathLength(run.points);
  }
  return runs;
}

function boxRoutes(
  source: Point,
  lane: Lane,
  boxId: string,
  targets: Target[],
  env: Env,
): WireRun[] {
  const banked = attachBanks(
    source,
    lane,
    draftRoutes(source, lane, targets, env.scan),
    env.tracks,
  );
  return finishRoutes(banked, env, boxId);
}

function fromBox(points: Point[], paths: Env['paths']) {
  if (points.length >= 3 && paths.clear(points.slice(0, 2))) {
    const branch = paths.route(points.slice(1));
    if (branch) return [points[0], ...branch];
  }
  return paths.route(points);
}

function protectedDraft(
  d: ReturnType<typeof attachBanks>[number],
  paths: Env['paths'],
) {
  const prefix = d.bank ? fromBox(d.points.slice(0, 4), paths) : [];
  const rest = d.bank
    ? paths.route(d.points.slice(5))
    : fromBox(d.points, paths);
  if (prefix && rest) {
    const bay = d.bank ? prefix.length - 1 : -1;
    if (d.bank) prefix.push(d.points[4]);
    const points = [...prefix, ...straighten(rest, 1)];
    if (paths.clear(points)) return { ...d, points, bay };
  }
  const direct = paths.route([d.points[0], ...d.points.slice(-2)]);
  return direct ? { ...d, points: direct, bank: null, bay: -1 } : null;
}

function finishRoutes(
  banked: ReturnType<typeof attachBanks>,
  env: Env,
  boxId: string,
) {
  env.paths.beginBox();
  const drafts = banked.flatMap((d) => {
    const draft = protectedDraft(d, env.paths);
    return draft ? [draft] : [];
  });
  const routes = planRouteCrossings(
    drafts.map((d) => d.points),
    env.tracks,
    env.sleepers,
    (route, index, count) =>
      index === count - 1 || index === drafts[route].bay || index === 0,
    env.paths.clear,
  );
  return drafts.map((d, i) => {
    const { points, bay } = d;
    const path = env.paths.clear(routes[i]) ? routes[i] : points;
    const run = makeRun(d.target, path, d.bank, d.direction, boxId);
    if (d.bank) run.baySegment = path.indexOf(points[bay]);
    return run;
  });
}

function attachBanks(
  source: Point,
  lane: Lane,
  drafts: ReturnType<typeof draftRoutes>,
  tracks: Point[][],
) {
  const banks = wireBankSites(
    source,
    lane.at(source.x),
    drafts.filter((d) => d.outdoor).map((d) => d.direction),
    tracks,
  );
  let slot = 0;
  return drafts.map((d) => {
    const bank = d.outdoor ? banks[slot++] : null;
    return {
      ...d,
      bank,
      points: bank ? bankPoints(d.points, bank, d.direction, lane) : d.points,
    };
  });
}

function portCenter(target: Target) {
  return point(
    (target.ports[0].x + target.ports[1].x) / 2,
    (target.ports[0].y + target.ports[1].y) / 2,
  );
}

function draftRoutes(source: Point, lane: Lane, targets: Target[], scan: Scan) {
  const trunks = trunkRoutes(
    source,
    lane,
    targets.map((t) => ({ approach: t.approach, end: portCenter(t) })),
    scan,
  );
  return targets.map((target, i) => ({
    ...draftRoute(
      target,
      straighten(trunks[i] ?? directPoints(source, lane, target)),
      source,
    ),
    ...(trunks[i] ? { outdoor: false } : {}),
  }));
}

function makeRun(
  target: Target,
  points: Point[],
  bank: Point | null,
  direction: number,
  boxId: string,
): WireRun {
  return {
    kind: target.kind,
    id: target.id,
    boxId,
    bank,
    bankYaw: (-direction * Math.PI) / 2,
    length: pathLength(points),
    baySegment: bank ? 3 : -1,
    ports: target.ports,
    points,
  };
}

function directPoints(source: Point, lane: Lane, target: Target) {
  const x = Math.round(target.approach.x / 4) * 4,
    end = point(
      (target.ports[0].x + target.ports[1].x) / 2,
      (target.ports[0].y + target.ports[1].y) / 2,
    );
  return [
    source,
    lane.point(source.x),
    ...lane.leg(source.x, x),
    lane.point(x),
    point(x, target.approach.y),
    target.approach,
    end,
  ].filter(
    (p, i, all) =>
      i === 0 || Math.hypot(p.x - all[i - 1].x, p.y - all[i - 1].y) > 1e-6,
  );
}

function bankPoints(
  points: Point[],
  bank: Point,
  direction: number,
  lane: Lane,
): Point[] {
  const inlet = bank.x - direction * 2.5,
    outlet = bank.x + direction * 2.5;
  return [
    points[0],
    points[1],
    point(inlet, points[1].y),
    point(inlet, bank.y),
    point(outlet, bank.y),
    lane.point(outlet),
    ...points
      .slice(2)
      .filter(
        (p, i, rest) =>
          i >= rest.length - 2 || direction * (p.x - outlet) > 0.5,
      ),
  ];
}

function straighten(points: Point[], keep = 2) {
  return points.filter((p, i) => {
    const a = points[i - 1],
      b = points[i + 1];
    if (i < keep || !b) return true;
    const cross = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x),
      dot = (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y);
    return dot <= 0 || Math.abs(cross) > 1e-6 * Math.max(1, dot);
  });
}

export function pathLength(points: Point[]) {
  return points
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y),
      0,
    );
}

function corridorY(
  source: Point,
  bounds: Bounds,
  tracks: Point[][],
  reaches: number[],
) {
  let lane = bounds.y - 1;
  tracks.forEach((track, k) => {
    for (const p of track)
      if (Math.abs(p.x - source.x) < 3 && Math.abs(p.y - lane) < reaches[k])
        lane = p.y + reaches[k];
  });
  return lane;
}

function wireTargets(n: Network, boxId: string, ids: string[]): Target[] {
  const switches = ids.flatMap((id) => switchTarget(n, id));
  return [
    ...switches,
    ...n.signals
      .filter((s) => s.interlockingId === boxId)
      .map((s): Target => ({
        kind: 'signal',
        id: s.id,
        ...signalWirePlacement(n, s),
      })),
  ];
}

function switchTarget(n: Network, id: string): Target[] {
  const sw = n.switches.find((s) => s.id === id);
  if (!sw || sw.hand) return [];
  const model = slipOfSwitch(n, id)
    ? slipDriveModel(n, sw, null)
    : mechanicalDriveModel(n, sw, turnoutDriveSide(n, sw), null);
  return [
    {
      kind: 'switch',
      id,
      ports: [model.anchors.wireIn, model.anchors.wireOut].map((p) =>
        transform(p, model.origin, model.yaw),
      ),
      approach: transform(point(1.6, 0.35), model.origin, model.yaw),
    },
  ];
}

export function trackWireSamples(n: Network): Point[][] {
  return Object.values(n.edges).map((edge) => {
    const count = Math.ceil(edge.geometry.length / 2);
    return Array.from({ length: count + 1 }, (_, i) =>
      sample(edge.geometry, (i * edge.geometry.length) / count),
    );
  });
}

function draftRoute(target: Target, points: Point[], source: Point) {
  const length = pathLength(points);
  return {
    target,
    points,
    length,
    outdoor: outdoorTensionerRequired(target.kind, length),
    direction: target.approach.x < source.x ? -1 : 1,
  };
}
