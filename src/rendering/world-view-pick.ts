import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { p42Entries } from '../shared/p42-family';
import { p8Entries } from '../shared/p8-geometry';
import { hasG12Chassis } from '../shared/g12-family';
import { g12Extension } from '../shared/g12-geometry';
import { tablePlan } from '../simulation/level-depot';
import { tableCenter } from '../simulation/turntable';
import { nearestRail, crossingPoint, liftPoint } from './track-projection';
import { heightOffset } from './modular/assembly';
import { hideCrossingBadge } from './tracks/slip/scissors';
import { containsP8Part } from './p8-vehicle';
import {
  containsXviiihPart,
  containsBay55Part,
  containsG34hPart,
  containsP35nPart,
  containsS36Part,
  containsS9Part,
} from './s9-vehicle';
import { containsG3Part } from './g3-vehicle';
import { containsInterlockingBuilding } from './interlocking-building-placement';
import { renderPartPoses } from './vehicle-grade';
import { containsG81Part } from './g81-vehicle';
import type { GameState, Point, Selection } from '../shared/types';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { containsVehicle, isModeledVehicle } from './vehicle-layout';
import { industryAt } from './industry-focus';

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
  const plan = tablePlan(s.network);
  const q = liftPoint(tableCenter(s.network), 0.38);
  return Math.hypot(q.x - p.x, q.y - p.y) <= plan.radius
    ? { kind: 'track', id: plan.edge }
    : null;
};
const pickInterlocking: Picker = (s, p) => {
  const box = s.network.interlockings.find((b) =>
    containsInterlockingBuilding(s.network, b, p),
  );
  return box ? { kind: 'interlocking', id: box.id } : null;
};

const pickIndustry: Picker = (s, p) => {
  const id = industryAt(s, p);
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
  [XVIIIH.model]: containsXviiihPart,
  [BAY55.model]: containsBay55Part,
  [G34H.model]: containsG34hPart,
  [P35N.model]: containsP35nPart,
  'Bayerische S 3/6': containsS36Part,
  'Preußische S 9': containsS9Part,
  'Preußische P 3.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p31'),
  'Mecklenburgische P 3.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p31'),
  'Preußische G 1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g1'),
  'Preußische G 2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g2'),
  'Preußische G 4.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g41'),
  'Preußische G 4.2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g42'),
  'Preußische G 4.3': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g43'),
  'Preußische G 5.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g51'),
  'Preußische G 5.4': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g54'),
  'Preußische P 1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p1'),
  'Preußische P 2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p2'),
  'Mecklenburgische P 2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p2m'),
  'Preußische P 3.2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p32'),
  'Preußische S 1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's1'),
  ...p42Entries<typeof containsS9Part>((part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p42'),
  ),
  'Sächsische VIII V1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'viiiv1'),
  'Preußische S 2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's2'),
  'Preußische S 7': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's7'),
  'Preußische P 7': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p7'),
  'Preußische P 10': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p10'),
  'Preußische P 6': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p6'),
  'Sächsische XII H2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'xiih2'),
  'Preußische P 4.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p41'),
  'Oldenburgische P 4.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'p41o'),
  'Oldenburgische S 5.2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's52o'),
  'Oldenburgische S 3': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's3o'),
  'Preußische S 5.2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's52'),
  'Preußische S 6': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's6'),
  'Preußische S 10': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's10'),
  'Preußische S 10.2': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's102'),
  'Preußische S 10.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's101'),
  'Elsaß-Lothringische S 10.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's101'),
  'Elsaß-Lothringische S 10.1 von Borries': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's101'),
  'Preußische S 5.1': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's51'),
  'Elsaß-Lothringische S 5': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's51'),
  'Preußische S 4': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's4'),
  'Elsaß-Lothringische S 3': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's3'),
  'Elsaß-Lothringische S 4': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's3'),
  'Preußische S 3': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 's3'),
  'Preußische G 3': containsG3Part,
  'Elsaß-Lothringische G 3': containsG3Part,
  'Mecklenburgische G 3': containsG3Part,
  'Preußische G 10': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g10l'),
  'Elsaß-Lothringische G 10': (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g10l'),

  ...p8Entries(containsP8Part),
  'Preußische G 7.2': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g72'),
  'Preußische G 7.3': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g73'),
  'Preußische G 8.2': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g82'),
  'Preußische G 8.3': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g83'),
  'Preußische G 7.1': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g71'),
  'Preußische G 9': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, 'g9'),
  'Preußische G 8': (part, pose, p, padding) =>
    containsG81Part(part, pose, p, padding, true),
  'Preußische G 8.1': containsG81Part,
  'Elsaß-Lothringische G 8.1': containsG81Part,
  'Mecklenburgische G 8.1': containsG81Part,
};

function g12Hit(extra: number): typeof containsS9Part {
  return (part, pose, p, padding) =>
    containsG3Part(part, pose, p, padding, 'g12', extra);
}
function onTrackPlane(
  pose: Point & { angle: number; pitch: number; trackHeight: number },
  p: Point,
) {
  const offset = heightOffset(pose.trackHeight);
  const x = p.x - offset.x,
    y = p.y - offset.y;
  if (!pose.pitch) return { x, y };
  const c = Math.cos(pose.angle),
    s = Math.sin(pose.angle);
  const rise = heightOffset(Math.sin(pose.pitch));
  const along =
    ((x - pose.x) * c + (y - pose.y) * s) /
    (Math.cos(pose.pitch) + rise.x * c + rise.y * s);
  const shift = along * (1 - Math.cos(pose.pitch));
  return {
    x: x - rise.x * along + c * shift,
    y: y - rise.y * along + s * shift,
  };
}

function vehicleContains(
  s: GameState,
  pose: ReturnType<typeof vehiclePoses>[number],
  p: Point,
  padding: number,
) {
  const v = s.vehicles[pose.id],
    partHit = hasG12Chassis(v.model)
      ? g12Hit(g12Extension(v))
      : PART_HITS[v.model];
  if (partHit)
    return renderPartPoses(s, v.id).some(
      (part) =>
        part.partId !== 'body' &&
        partHit(part.partId, part, onTrackPlane(part, p), padding),
    );
  p = onTrackPlane(pose, p);
  if (isModeledVehicle(v)) return containsVehicle(v, pose, p, padding);
  return Math.hypot(pose.x - p.x, pose.y - p.y) < padding * 4;
}

const pickCrossing: Picker = (s, p, scale) => {
  const crossing = s.network.crossings.find((c) => {
    if (c.slip) return false;
    const q = crossingPoint(s.network, c);
    return (
      Math.hypot(q.x - p.x, q.y - p.y) < 10 / scale ||
      (!hideCrossingBadge(s.network, c) &&
        Math.hypot(q.x - p.x, q.y - 12 - p.y) < 10 / scale)
    );
  });
  return crossing ? { kind: 'crossing', id: crossing.id } : null;
};
