import type { Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { sample } from '../simulation/geometry';
import { waterCraneSites } from '../simulation/water-cranes';
import { createGroundBase } from './ground-fringe';
import { COAL_GROUND } from './yard-grounds';
import { rectOutline } from './terrain/map-yards';
import type { ShedSite } from './depot-sites';

const MARGIN = 3;

function toLocal(site: ShedSite, p: Point): Point {
  const dx = p.x - site.x,
    dy = p.y - site.y,
    c = Math.cos(site.angle),
    s = Math.sin(site.angle);
  return { x: dx * c + dy * s, y: -dx * s + dy * c };
}

function trackStart(network: Network): Point[] {
  const edge = network.engineShed && network.edges[network.engineShed.edgeId];
  return edge ? [sample(edge.geometry, 0)] : [];
}

function apronPoints(network: Network, site: ShedSite) {
  const coal = coalCraneSites(network)[0],
    water = waterCraneSites(network)[0];
  const shed = [
    { x: -site.halfLength, y: -site.halfWidth },
    { x: site.halfLength, y: site.halfWidth },
  ];
  const world = [
    ...(coal
      ? COAL_GROUND.flatMap((r) =>
          rectOutline(r, { ...coal.ground, angle: coal.restAngle }),
        )
      : []),
    ...(water ? [water.ground, water.track] : []),
    ...trackStart(network),
  ];
  return [...shed, ...world.map((p) => toLocal(site, p))];
}

export function depotApron(network: Network, site: ShedSite) {
  const points = apronPoints(network, site),
    xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const left = Math.min(...xs) - MARGIN,
    top = Math.min(...ys) - MARGIN;
  const apron = createGroundBase(
    [
      {
        x: left,
        y: top,
        w: Math.max(...xs) + MARGIN - left,
        h: Math.max(...ys) + MARGIN - top,
      },
    ],
    'building',
  );
  apron.rotation = site.angle;
  apron.position.set(site.x, site.y);
  return apron;
}
