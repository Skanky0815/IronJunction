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
import { along, diamonds, onAxis, type Frame } from './diamond-layout';

export function isScissors(n: Network, c: TrackCrossing) {
  return diamonds(n).some(
    (d) => d.crossing.id === c.id && d.kind === 'scissors',
  );
}

export function hideCrossingBadge(n: Network, c: TrackCrossing) {
  return diamonds(n).some((d) => d.crossing.id === c.id);
}

export function scissors(n: Network) {
  return diamonds(n)
    .filter((d) => d.kind === 'scissors')
    .map((d) => d.crossing);
}

function gaps(n: Network, edge: TrackEdge, kind: 'scissors' | 'diamond') {
  return diamonds(n).flatMap(({ model, cuts, kind: type }) =>
    type === kind
      ? cuts
          .filter((m) => m.edgeId === edge.id)
          .map(({ distance }) => ({
            low: distance - model.reach,
            high: distance + model.reach,
          }))
      : [],
  );
}

export const scissorsGap = (n: Network, edge: TrackEdge) =>
  gaps(n, edge, 'scissors');
export const stationDiamondGap = (n: Network, edge: TrackEdge) =>
  gaps(n, edge, 'diamond');

function rails({ id, origin, yaw, half, reach, offset }: Frame): Part {
  const routes = [lineRoute('A', -half, reach), lineRoute('B', half, reach)];
  if (offset)
    routes.push(
      lineRoute('C1', 0, reach, -offset),
      lineRoute('C2', 0, reach, offset),
    );
  return {
    id: 'diamond:' + id,
    origin,
    yaw,
    shapes: diamondProfiles(routes, 2 * half).flatMap((p) =>
      outlineStrip(p.outline),
    ),
  };
}

export function diamondStations({ offset, reach, half }: Frame) {
  const count = Math.floor(
    (offset ? reach : reach * Math.cos(half)) / SLEEPER.spacing,
  );
  const frog = Math.round(HALF_GAUGE / Math.sin(half) / SLEEPER.spacing);
  return Array.from({ length: 2 * count + 1 }, (_, i) => {
    const index = i - count;
    return {
      x: index * SLEEPER.spacing,
      paired: index === 0 || Math.abs(index) === frog,
    };
  });
}

function timberPositions(model: Frame) {
  const delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return diamondStations(model).flatMap(({ x, paired }) =>
    paired ? [x - delta, x + delta] : [x],
  );
}

function timbers(model: Frame) {
  const { id, yaw, half, offset } = model;
  const h = HALF_GAUGE / Math.cos(half);
  return timberPositions(model).map((x, i) => {
    const y = Math.abs(x * Math.tan(half));
    const seats = [-y - h, -y + h, y - h, y + h];
    if (offset) {
      for (const d of [-offset, offset])
        seats.push(d - HALF_GAUGE, d + HALF_GAUGE);
    }
    seats.sort((a, b) => a - b);
    const end = offset ? offset + 1.3 : y + SLEEPER.length / 2;
    return compactSleeper(
      'diamond-sleeper:' + id + ':' + i,
      onAxis(model, x),
      yaw,
      -end,
      end,
      seats.filter((v, j) => !j || v - seats[j - 1] > (offset ? 0 : 0.14)),
    );
  });
}

export function insideScissors(m: Frame, p: Part['origin']) {
  const across =
    (p.y - m.origin.y) * Math.cos(m.yaw) - (p.x - m.origin.x) * Math.sin(m.yaw);
  return (
    Math.abs(p.z - m.origin.z) < 0.5 &&
    Math.abs(along(m, p)) < m.reach + 0.15 &&
    Math.abs(across) < m.offset + 1.3
  );
}

export function scissorsSleepers(n: Network, parts: Part[]) {
  const models = diamonds(n).filter((d) => d.kind === 'scissors');
  if (!models.length) return parts;
  return [
    ...parts.filter(
      (p) => !models.some(({ model }) => insideScissors(model, p.origin)),
    ),
    ...models.flatMap(({ model }) => timbers(model)),
  ];
}

export const diamondRails = (n: Network) =>
  diamonds(n).map(({ model }) => rails(model));

export const stationDiamondRails = (n: Network) =>
  diamonds(n)
    .filter((d) => d.kind === 'diamond')
    .map(({ model }) => rails(model));
export const stationDiamondSleepers = (n: Network) =>
  diamonds(n)
    .filter((d) => d.kind === 'diamond')
    .flatMap(({ model }) => timbers(model));

const study: Frame = {
  id: 'study',
  origin: point(),
  half: SLIP_ANGLE,
  yaw: 0,
  reach: 9.25,
  offset: 2.25,
};
export function scissorsRails(center: Point, id: string) {
  return rails({ ...study, id, origin: point(center.x, center.y) });
}
export function scissorsStudy() {
  return [rails(study), ...timbers(study)];
}
export function stationDiamondStudy() {
  const model = {
    ...study,
    half: SLIP_ANGLE / 2,
    yaw: -SLIP_ANGLE / 2,
    reach: 18,
    offset: 0,
  };
  return [rails(model), ...timbers(model)];
}
