import { tableCenter, RADIUS } from '../simulation/turntable';
import { groundLevel } from '../simulation/track-height';
import { nearestRail, crossingPoint, liftPoint } from './track-projection';
import {
  HARBOUR_SITES,
  harbourNetwork,
} from '../simulation/westhafen-industries';
import { loadingSections, loadingZone } from '../simulation/loading-zones';
import { heightOffset } from './modular/assembly';
import { hideCrossingBadge } from './tracks/slip/scissors';
import { containsP8Part } from './p8-vehicle';
import { containsS36Part, containsS9Part } from './s9-vehicle';
import { containsG3Part } from './g3-vehicle';
import { containsQuarry } from './quarry-placement';
import { containsInterlockingBuilding } from './interlocking-building-placement';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { containsG81Part } from './g81-vehicle';
import type { GameState, Point, Selection } from '../shared/types';
import { sample } from '../simulation/geometry';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import {
  KLEINWALDE_AREAS,
  INDUSTRY_AREAS,
  NEIGHBOUR_LABELS,
} from './industry-areas';
import { containsVehicle, isModeledVehicle } from './vehicle-layout';
import { falkenriedLayout } from './world-view-level';
import { hasQuarry } from './world-view-facilities';

type Picker = (s: GameState, p: Point, scale: number) => Selection;

export function trackHit(s: GameState, p: Point) {
  return Object.values(s.network.edges)
    .map((edge) => ({ edge, ...nearestRail(edge.geometry, p) }))
    .sort((a, b) => a.separation - b.separation)[0];
}

export function pickSelection(
  s: GameState,
  p: Point,
  scale: number,
): Selection {
  for (const pick of pickers()) {
    const selection = pick(s, p, scale);
    if (selection) return selection;
  }
  return null;
}

const pickers = (): Picker[] => [
  pickInterlocking,
  pickVehicle,
  pickTable,
  pickIndustry,
  pickCrossing,
];

const pickTable: Picker = (s, p) => {
  if (!s.turntable) return null;
  const q = liftPoint(tableCenter(s.network), 0.38);
  return Math.hypot(q.x - p.x, q.y - p.y) <= RADIUS
    ? { kind: 'track', id: 'table' }
    : null;
};
const pickInterlocking: Picker = (s, p) => {
  const box = s.network.interlockings.find((b) =>
    containsInterlockingBuilding(
      b,
      liftPoint(p, -groundLevel(s.network, b.point)),
    ),
  );
  return box ? { kind: 'interlocking', id: box.id } : null;
};

const pickHarbour: Picker = (s, p) => {
  for (const id of HARBOUR_SITES) {
    if (!s.economy.industries.some((i) => i.id === id)) continue;
    for (const site of loadingSections(id)) {
      const edge = s.network.edges[site];
      const { low, high, side } = loadingZone(s.network, site);
      const start = sample(edge.geometry, low);
      const dx = p.x - start.x,
        dy = p.y - start.y;
      const cos = Math.cos(start.angle),
        sin = Math.sin(start.angle);
      const along = dx * cos + dy * sin,
        offset = side * (dy * cos - dx * sin);
      if (
        along >= 0 &&
        along <= high - low &&
        offset >= 2.7 &&
        offset <= (id === 'l1' ? 3.4 : 7.5)
      )
        return { kind: 'industry', id };
    }
  }
  return null;
};

const pickIndustry: Picker = (s, p, scale) => {
  if (harbourNetwork(s.network)) return pickHarbour(s, p, scale);
  if (hasQuarry(s.network) && containsQuarry(s.network, p))
    return { kind: 'industry', id: 'mine' };
  if (s.network.edges.kwRamp) {
    const area = KLEINWALDE_AREAS.find(
      (a) => p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h,
    );
    return area ? { kind: 'industry', id: area.id } : null;
  }
  if (!falkenriedLayout()) return null;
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

const PART_HITS: Record<string, typeof containsS9Part | undefined> = {
  'Bayerische S 3/6': containsS36Part,
  'Preußische S 9': containsS9Part,
  'Preußische S 1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's1'),
  'Preußische G 3': containsG3Part,
  'Preußische G 10': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g10l'),
  'Preußische P 8': containsP8Part,
  'Preußische G 8.1': containsG81Part,
};

function vehicleContains(
  s: GameState,
  pose: ReturnType<typeof vehiclePoses>[number],
  p: Point,
  padding: number,
) {
  const offset = heightOffset(pose.trackHeight);
  p = { x: p.x - offset.x, y: p.y - offset.y };
  const v = s.vehicles[pose.id],
    partHit = PART_HITS[v.model];
  if (partHit)
    return vehiclePartPoses(s, v.id).some(
      (part) =>
        part.partId !== 'body' && partHit(part.partId, part, p, padding),
    );
  if (isModeledVehicle(v)) return containsVehicle(v, pose, p, padding);
  return Math.hypot(pose.x - p.x, pose.y - p.y) < padding * 4;
}

const pickCrossing: Picker = (s, p, scale) => {
  const crossing = s.network.crossings.find((c) => {
    if (c.slip) return false;
    const q = crossingPoint(s.network, c);
    return (
      Math.hypot(q.x - p.x, q.y - p.y) < 10 / scale ||
      (!hideCrossingBadge(c) &&
        Math.hypot(q.x - p.x, q.y - 12 - p.y) < 10 / scale)
    );
  });
  return crossing ? { kind: 'crossing', id: crossing.id } : null;
};
