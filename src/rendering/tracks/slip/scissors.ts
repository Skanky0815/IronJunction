import { heightAt } from '../../../simulation/track-height';
import type { Vec3 } from '../../modular/assembly';
import type {
  Network,
  Point,
  TrackEdge,
  TrackCrossing,
} from '../../../shared/types';
import { point, type Part } from '../../modular/assembly';
import { compactSleeper } from '../track3d/track3d-sleepers';
import { outlineStrip } from './slip-map-parts';
import { diamondProfiles } from './slip-profiles';
import { HALF_GAUGE, SLIP_ANGLE, lineRoute } from './slip-routes';

import { SLEEPER } from '../sleeper-model';

const REACH = 9.25;
const OFFSET = 2.25;

export function isScissors(c: TrackCrossing) {
  return (
    !c.slip &&
    ['w', 'e'].some((prefix) =>
      ['ToNorth', 'ToSouth'].every((suffix) =>
        c.members.some((m) => m.edgeId === prefix + suffix),
      ),
    )
  );
}

function isStationDiamond(c: TrackCrossing) {
  return (
    !c.slip &&
    c.members.some((m) => m.edgeId === 'p2') &&
    c.members.some((m) => m.edgeId === 'p3o')
  );
}

export function hideCrossingBadge(c: TrackCrossing) {
  return isScissors(c) || isStationDiamond(c);
}

export function scissors(n: Network) {
  return n.crossings.filter(isScissors);
}

export function scissorsGap(n: Network, edge: TrackEdge) {
  const match = scissors(n).find((c) =>
    c.members.some(
      (m) => m.edgeId === edge.id || m.edgeId.replace('To', '') === edge.id,
    ),
  );
  if (!match) return [];
  const mid = edge.geometry.length / 2;
  return [{ low: mid - REACH, high: mid + REACH }];
}

export function scissorsRails(center: Point, id: string): Part {
  const profiles = diamondProfiles(
    [
      lineRoute('A', -SLIP_ANGLE, REACH),
      lineRoute('B', SLIP_ANGLE, REACH),
      lineRoute('C1', 0, REACH, -OFFSET),
      lineRoute('C2', 0, REACH, OFFSET),
    ],
    2 * SLIP_ANGLE,
  );
  return {
    id: 'diamond:' + id,
    origin: point(center.x, center.y),
    shapes: profiles.flatMap((p) => outlineStrip(p.outline)),
  };
}

function timberPositions(reach = REACH, angle = SLIP_ANGLE) {
  const count = Math.floor(reach / SLEEPER.spacing),
    frog = Math.round(HALF_GAUGE / Math.sin(angle) / SLEEPER.spacing),
    delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return Array.from({ length: 2 * count + 1 }, (_, i) => i - count).flatMap(
    (index) => {
      const x = index * SLEEPER.spacing;
      return index === 0 || Math.abs(index) === frog
        ? [x - delta, x + delta]
        : [x];
    },
  );
}

function timbers(center: Point, id: string) {
  return timberPositions().map((x, i) => {
    const y = x * Math.tan(SLIP_ANGLE),
      h = HALF_GAUGE / Math.cos(SLIP_ANGLE),
      seats = [-1, 1].flatMap((sign) => [
        sign * OFFSET - HALF_GAUGE,
        sign * OFFSET + HALF_GAUGE,
        sign * y - h,
        sign * y + h,
      ]);
    return compactSleeper(
      'diamond-sleeper:' + id + ':' + i,
      point(center.x + x, center.y),
      0,
      -3.55,
      3.55,
      [...new Set(seats)],
    );
  });
}

export function scissorsSleepers(n: Network, parts: Part[]) {
  const crossings = scissors(n);
  if (!crossings.length) return parts;
  return [
    ...parts.filter(
      ({ origin: p }) =>
        !crossings.some(
          (c) =>
            Math.abs(p.x - c.point.x) < REACH + 0.15 &&
            Math.abs(p.y - c.point.y) < 3.55,
        ),
    ),
    ...crossings.flatMap((c) => timbers(c.point, c.id)),
  ];
}

export function scissorsStudy() {
  return [scissorsRails(point(), 'study'), ...timbers(point(), 'study')];
}

const STATION_REACH = 18;

export function stationDiamondGap(n: Network, edge: TrackEdge) {
  return n.crossings.filter(isStationDiamond).flatMap((c) =>
    c.members
      .filter((m) => m.edgeId === edge.id)
      .map(({ distance }) => ({
        low: distance - STATION_REACH,
        high: distance + STATION_REACH,
      })),
  );
}

function stationRails(
  id: string,
  origin: Vec3,
  yaw: number,
  half: number,
): Part {
  const routes = [
    lineRoute('A', -half, STATION_REACH),
    lineRoute('B', half, STATION_REACH),
  ];
  return {
    id: 'diamond:' + id,
    origin,
    yaw,
    shapes: diamondProfiles(routes, 2 * half).flatMap((p) =>
      outlineStrip(p.outline),
    ),
  };
}

function stationTimbers(id: string, origin: Vec3, yaw: number, half: number) {
  const h = HALF_GAUGE / Math.cos(half);
  return timberPositions(STATION_REACH * Math.cos(half), half).map((x, i) => {
    const y = Math.abs(x * Math.tan(half));
    const seats = [-y - h, -y + h, y - h, y + h].sort((a, b) => a - b);
    const end = y + SLEEPER.length / 2;
    return compactSleeper(
      'diamond-sleeper:' + id + ':' + i,
      point(
        origin.x + x * Math.cos(yaw),
        origin.y + x * Math.sin(yaw),
        origin.z,
      ),
      yaw,
      -end,
      end,
      seats.filter((v, j) => !j || v - seats[j - 1] > 0.14),
    );
  });
}

function stationParts<T>(
  n: Network,
  build: (id: string, origin: Vec3, yaw: number, half: number) => T,
) {
  return n.crossings.filter(isStationDiamond).map((c) => {
    const [a, b] = c.members;
    const z = heightAt(n.edges[a.edgeId].geometry, a.distance);
    return build(
      c.id,
      point(c.point.x, c.point.y, z),
      (a.angle + b.angle) / 2,
      Math.abs(a.angle - b.angle) / 2,
    );
  });
}

export const stationDiamondRails = (n: Network) =>
  stationParts(n, stationRails);
export const stationDiamondSleepers = (n: Network) =>
  stationParts(n, stationTimbers).flat();

export function stationDiamondStudy() {
  const args = ['study', point(), -SLIP_ANGLE / 2, SLIP_ANGLE / 2] as const;
  return [stationRails(...args), ...stationTimbers(...args)];
}
