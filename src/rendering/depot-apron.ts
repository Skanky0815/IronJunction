import type { Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { sample } from '../simulation/geometry';
import { waterCraneSites } from '../simulation/water-cranes';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point } from './modular/assembly';
import { surface } from './platform-primitives';
import type { MaterialPalette } from './coal-materials';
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

function apronCorners(network: Network, site: ShedSite) {
  if (network.edges.table) {
    const { x, y } = network.nodes.bwe.point;
    return [
      [-68, -32],
      [8, -32],
      [204, -6],
      [204, 23],
      [-68, 32],
    ].map(([dx, dy]) => point(x + dx, y + dy, 0.02));
  }
  const points = apronPoints(network, site),
    xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x0 = Math.min(...xs) - MARGIN,
    y0 = Math.min(...ys) - MARGIN,
    x1 = Math.max(...xs) + MARGIN,
    y1 = Math.max(...ys) + MARGIN,
    c = Math.cos(site.angle),
    s = Math.sin(site.angle);
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ].map(([x, y]) =>
    point(site.x + x * c - y * s, site.y + x * s + y * c, 0.02),
  );
}

export function depotApron(
  network: Network,
  site: ShedSite,
  materials: MaterialPalette,
) {
  const layer = new ModelLayer();
  const part = {
    id: 'depot-apron',
    origin: point(),
    anchors: {},
    shapes: [surface(apronCorners(network, site), 0x978b70, 'platformGravel')],
  };
  paintAssemblyParts(
    layer,
    placeAssembly({ id: 'depot-apron', parts: [part] }, {}),
    true,
    materials,
    true,
    false,
  );
  return layer;
}
