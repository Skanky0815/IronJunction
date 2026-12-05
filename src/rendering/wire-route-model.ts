import { wireBankSites } from './wire-bank-placement';
import { fitWireDrop } from './wire-crossing-placement';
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

const LANE_CLEARANCE = 3.6;
type Bounds = { x: number; y: number; width: number; height: number };

export function wireRuns(network: Network): WireRun[] {
  const tracks = trackWireSamples(network),
    sleepers = wireSleeperFootprints(network);
  return network.interlockings.flatMap((box) => {
    const source = interlockingWirePoint(box) ?? box.point;
    const bounds = interlockingBuildingBounds(box) ?? {
      x: source.x - 4,
      y: source.y - 4,
      width: 8,
      height: 8,
    };
    const lane = corridorY(source, bounds, tracks);
    return boxRoutes(
      source,
      lane,
      box.id,
      wireTargets(network, box.id, box.switchIds),
      tracks,
      sleepers,
    );
  });
}

function boxRoutes(
  source: Point,
  lane: number,
  boxId: string,
  targets: Target[],
  tracks: Point[][],
  sleepers: SleeperFootprint[],
): WireRun[] {
  const drafts = targets.map((target) =>
    draftRoute(source, lane, target, tracks, sleepers),
  );
  const banks = wireBankSites(
    source,
    lane,
    drafts.filter((d) => d.outdoor).map((d) => d.direction),
    tracks,
  );
  let slot = 0;
  return drafts.map((d) =>
    makeRun(
      d.target,
      d.points,
      d.outdoor ? banks[slot++] : null,
      d.direction,
      boxId,
      d.length,
    ),
  );
}

function makeRun(
  target: Target,
  points: Point[],
  bank: Point | null,
  direction: number,
  boxId: string,
  length: number,
): WireRun {
  return {
    kind: target.kind,
    id: target.id,
    boxId,
    bank,
    bankYaw: (-direction * Math.PI) / 2,
    length,
    baySegment: bank ? 3 : -1,
    ports: target.ports,
    points: bank ? bankPoints(points, bank, direction) : points,
  };
}

function directPoints(
  source: Point,
  lane: number,
  target: Target,
  tracks: Point[][],
  sleepers: SleeperFootprint[],
): Point[] {
  const dropX = Math.round(target.approach.x / 4) * 4;
  const drop = fitWireDrop(
    point(dropX, lane),
    point(dropX, target.approach.y),
    tracks,
    sleepers,
  );
  const end = point(
    (target.ports[0].x + target.ports[1].x) / 2,
    (target.ports[0].y + target.ports[1].y) / 2,
  );
  return [source, point(source.x, lane), ...drop, target.approach, end].filter(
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
    ...points.slice(2),
  ];
}

export function pathLength(points: Point[]) {
  return points
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y),
      0,
    );
}

function corridorY(source: Point, bounds: Bounds, tracks: Point[][]) {
  let lane = bounds.y - 1;
  for (const track of tracks)
    for (const p of track)
      if (Math.abs(p.x - source.x) < 3 && Math.abs(p.y - lane) < LANE_CLEARANCE)
        lane = p.y + LANE_CLEARANCE;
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

function draftRoute(
  source: Point,
  lane: number,
  target: Target,
  tracks: Point[][],
  sleepers: SleeperFootprint[],
) {
  const points = directPoints(source, lane, target, tracks, sleepers);
  const length = pathLength(points);
  return {
    target,
    points,
    length,
    outdoor: outdoorTensionerRequired(target.kind, length),
    direction: target.approach.x < source.x ? -1 : 1,
  };
}
