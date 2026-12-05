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
  interlockingBuildingBounds,
  interlockingWirePoint,
} from './interlocking-building-placement';
import { signalWirePlacement } from './signal-wire-placement';
import { mechanicalDriveModel } from './tracks/mechanical-drive-model';
import { turnoutDriveSide } from './tracks/turnout-anchors';
import { slipOfSwitch } from './tracks/slip/slip-map-frame';
import { slipDriveModel } from './tracks/slip/slip-map-equipment';
import { point, transform } from './modular/assembly';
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
  ports: Vec3[];
};
type Target = Pick<WireRun, 'kind' | 'id' | 'ports'> & { approach: Point };

type Env = {
  tracks: Point[][];
  sleepers: SleeperFootprint[];
  scan: Scan;
};
type Bounds = { x: number; y: number; width: number; height: number };

export function wireRuns(network: Network): WireRun[] {
  const tracks = trackWireSamples(network),
    sleepers = wireSleeperFootprints(network),
    reaches = trackReaches(network),
    scan = trackScan(tracks, reaches);
  return network.interlockings.flatMap((box) => {
    const source = interlockingWirePoint(box) ?? box.point;
    const bounds = interlockingBuildingBounds(box) ?? {
      x: source.x - 4,
      y: source.y - 4,
      width: 8,
      height: 8,
    };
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
      { tracks, sleepers, scan },
    );
  });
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
  const routes = planRouteCrossings(
    banked.map((d) => d.points),
    env.tracks,
    env.sleepers,
    (route, index, count) =>
      index === count - 1 || index <= (banked[route].bank ? 4 : 0),
  );
  return banked.map((d, i) =>
    makeRun(d.target, routes[i], d.bank, d.direction, boxId),
  );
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
      points: bank ? bankPoints(d.points, bank, d.direction) : d.points,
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

function bankPoints(points: Point[], bank: Point, direction: number): Point[] {
  const inlet = bank.x - direction * 2.5,
    outlet = bank.x + direction * 2.5;
  return [
    points[0],
    points[1],
    point(inlet, points[1].y),
    point(inlet, bank.y),
    point(outlet, bank.y),
    point(outlet, points[1].y),
    ...points
      .slice(2)
      .filter(
        (p, i, rest) =>
          i >= rest.length - 2 || direction * (p.x - outlet) > 0.5,
      ),
  ];
}

function straighten(points: Point[]) {
  return points.filter((p, i) => {
    const a = points[i - 1],
      b = points[i + 1];
    if (i < 2 || !b) return true;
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
