import { isCcVehicle } from './cc-vehicle';
import { containsQuarry } from './quarry-placement';
import {
  interlockingBuildingPlacement,
  containsInterlockingBuilding,
} from './interlocking-building-placement';
import { switchLanternHead } from './switch-lantern-placement';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { containsG81Part } from './g81-vehicle';
import type { GameState, Point, Selection } from '../shared/types';
import { nearest } from '../simulation/geometry';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { signalHeadPoint } from './signals';
import { INDUSTRY_AREAS, NEIGHBOUR_LABELS } from './industry-areas';
import { containsVehicleArtwork, vehicleArtKey } from './vehicle-art-layout';
import { containsInterlocking } from './scenery-layout';

type Picker = (s: GameState, p: Point, scale: number) => Selection;

export function trackHit(s: GameState, p: Point) {
  return Object.values(s.network.edges)
    .map((edge) => ({ edge, ...nearest(edge.geometry, p) }))
    .sort((a, b) => a.separation - b.separation)[0];
}

export function pickSelection(
  s: GameState,
  p: Point,
  scale: number,
): Selection {
  for (const pick of pickers(scale)) {
    const selection = pick(s, p, scale);
    if (selection) return selection;
  }
  return null;
}

function pickers(scale: number): Picker[] {
  return [
    ...(scale >= 2
      ? [pickSignal, pickInterlocking]
      : [pickInterlocking, pickSignal]),
    pickVehicle,
    pickIndustry,
    pickCrossing,
    pickSwitch,
  ];
}

const pickInterlocking: Picker = (s, p) => {
  const box = s.network.interlockings.find((b) =>
    interlockingBuildingPlacement(b)
      ? containsInterlockingBuilding(b, p)
      : containsInterlocking(b.point, p),
  );
  return box ? { kind: 'interlocking', id: box.id } : null;
};

const pickIndustry: Picker = (s, p) => {
  if (containsQuarry(s.network, p)) return { kind: 'industry', id: 'mine' };
  const area = INDUSTRY_AREAS.find(
    (a) =>
      a.id !== 'mine' &&
      p.x >= a.x - a.w / 2 - 4 &&
      p.x <= a.x + a.w + 4 &&
      p.y >= a.y - a.h / 2 - 4 &&
      p.y <= a.y + a.h + 4,
  );
  const label = NEIGHBOUR_LABELS.find(
    (l) => Math.abs(p.x - l.x) < 50 && Math.abs(p.y - l.y) < 12,
  );
  const id = area?.id ?? label?.id;
  return id ? { kind: 'industry', id } : null;
};

const pickSignal: Picker = (s, p, scale) => {
  const signal = s.network.signals.find((signal) => {
    const q = signalHeadPoint(s.network, signal);
    return Math.hypot(q.x - p.x, q.y - p.y) < 5 / scale;
  });
  return signal ? { kind: 'signal', id: signal.id } : null;
};

export function pickVehicle(
  s: GameState,
  p: Point,
  scale: number,
  pad = 3,
): Selection {
  const poses = vehiclePoses(s).filter((v) => !v.offstage);
  const hit = (padding: number) =>
    poses
      .filter((v) => vehicleContains(s, v, p, padding))
      .reduce<(typeof poses)[number] | undefined>(
        (best, v) =>
          best &&
          Math.hypot(best.x - p.x, best.y - p.y) <
            Math.hypot(v.x - p.x, v.y - p.y)
            ? best
            : v,
        undefined,
      );
  const vehicle = hit(0) ?? hit(pad / scale);
  return vehicle ? { kind: 'vehicle', id: vehicle.id } : null;
}

function vehicleContains(
  s: GameState,
  pose: ReturnType<typeof vehiclePoses>[number],
  p: Point,
  padding: number,
) {
  const v = s.vehicles[pose.id];
  if (v.model === 'Preußische G 8.1')
    return vehiclePartPoses(s, v.id).some(
      (part) =>
        part.partId !== 'body' &&
        containsG81Part(part.partId, part, p, padding),
    );
  if (isCcVehicle(v) || vehicleArtKey(v))
    return containsVehicleArtwork(v, pose, p, padding);
  return Math.hypot(pose.x - p.x, pose.y - p.y) < padding * 4;
}

const pickCrossing: Picker = (s, p, scale) => {
  const crossing = s.network.crossings.find(
    (c) =>
      !c.slip &&
      (Math.hypot(c.point.x - p.x, c.point.y - p.y) < 10 / scale ||
        Math.hypot(c.point.x - p.x, c.point.y - 12 - p.y) < 10 / scale),
  );
  return crossing ? { kind: 'crossing', id: crossing.id } : null;
};

const pickSwitch: Picker = (s, p, scale) => {
  let best: { id: string; d: number } | null = null;
  for (const sw of s.network.switches) {
    const n = s.network.nodes[sw.nodeId].point,
      head = switchLanternHead(s.network, sw),
      d =
        Math.min(
          Math.hypot(head.x - p.x, head.y - p.y) / 10,
          Math.hypot(n.x - p.x, n.y - p.y) / 5,
        ) * scale;
    if (d < 1 && (!best || d < best.d)) best = { id: sw.id, d };
  }
  return best ? { kind: 'switch', id: best.id } : null;
};
