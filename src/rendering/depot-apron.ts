import { depot } from '../simulation/level-depot';
import type { Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { sample } from '../simulation/geometry';
import { waterCraneSites } from '../simulation/water-cranes';
import { ModelLayer } from './model-layer';
import { createSandGround } from './sand-ground';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point } from './modular/assembly';
import { surface } from './platform-primitives';
import type { MaterialPalette } from './coal-materials';
import { coalFootprint } from './yard-grounds';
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
  const coal = coalCraneSites(network).filter((c) => c.apron),
    water = waterCraneSites(network).filter((c) => c.apron);
  const shed = [
    { x: -site.halfLength, y: -site.halfWidth },
    { x: site.halfLength, y: site.halfWidth },
  ];
  const world = [
    ...coal.flatMap((c) =>
      coalFootprint(c.bunkerOffset).flatMap((r) =>
        rectOutline(r, { ...c.ground, angle: c.restAngle }),
      ),
    ),
    ...water.flatMap((c) => [c.ground, c.track]),
    ...trackStart(network),
  ];
  return [...shed, ...world.map((p) => toLocal(site, p))];
}

function apronCorners(network: Network, site: ShedSite) {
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
  apron?: Point[],
) {
  const table = depot(network)?.table;
  if (table && apron?.length) {
    const { x, y } = network.nodes[table.entryNode].point;
    const outline = apron.map((p) => ({ x: x + p.x, y: y + p.y }));
    return createSandGround([outline], materials, 'depot-apron');
  }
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
