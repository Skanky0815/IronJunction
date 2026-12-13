import { ModelLayer } from './model-layer';
import type { GameState, Network, Point } from '../shared/types';
import {
  sandConnection,
  sandSite,
  SAND_REACH,
} from '../simulation/sand-service';
import { SERVICE_DURATION } from '../simulation/service';
import { sandStationParts, SAND_SPOUT } from './sand-station-model';
import { point, project, transform } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { gpuScope, gpuLift } from './gpu/gpu-routing';
import { tube } from './platform-primitives';
import { YARD_TOP } from './terrain/yard-plateaus';
import { RAIL_LEVEL } from './track-style';
import type { WorldContext } from './world-view-types';

type Site = NonNullable<ReturnType<typeof sandSite>>;
function near(p: Point, a: Point, b: Point, r: number) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)),
  );
  return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y) <= r;
}
export function sandHit(network: Network, p: Point, scale: number) {
  const site = sandSite(network);
  if (!site) return null;
  const origin = point(site.ground.x, site.ground.y, YARD_TOP);
  const at = (x: number, y: number, z: number) =>
    project(transform(point(x, y, z), origin, site.restAngle));
  const pad = 4 / scale;
  if (
    near(p, at(0, 0, 0), at(0, 0, 7.8), 0.93 + pad) ||
    near(p, at(0, 0, 5.87), at(0, SAND_REACH, SAND_SPOUT), 0.15 + pad)
  )
    return site;
  for (const z of [0, 1.3, 2.6, 3.35]) {
    if (near(p, at(2.1, -0.27, z), at(4.3, -0.27, z), 1.85 + pad)) return site;
  }
  return null;
}
export function sandPointer(
  ctx: WorldContext,
  p: Point,
  scale: number,
  click: boolean,
) {
  if (!sandHit(ctx.network, p, scale)) return false;
  const { selection, state, onCommand, onSelect } = ctx.props.current;
  if (!click) {
    ctx.app.canvas.title = `Besandung · ${state.workshop.sand} kg im Bw`;
    ctx.app.canvas.style.cursor = 'pointer';
  } else if (
    selection?.kind === 'vehicle' &&
    state.vehicles[selection.id]?.kind === 'locomotive'
  )
    onCommand({
      type: 'driveToSand',
      vehicleId: selection.id,
      craneId: 'sand',
    });
  else onSelect({ kind: 'industry', id: 'bw' });
  return true;
}
export function createSandStation(ctx: WorldContext) {
  const site = sandSite(ctx.network);
  if (!site) return () => false;
  const building = new ModelLayer(),
    hose = new ModelLayer();
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  gpuScope(() =>
    gpuLift(YARD_TOP, () =>
      paintAssemblyParts(
        building,
        sandStationParts(site.restAngle),
        true,
        materials,
      ),
    ),
  );
  building.position.set(site.ground.x, site.ground.y);
  hose.position.set(site.track.x, site.track.y);
  ctx.layers.world.addChild(building, hose);
  let last = '';
  return (s: GameState) => {
    const c = s.consists.find((c) => c.service?.kind === 'sand');
    const key = c ? `${c.id}:${c.service!.remaining}` : '';
    if (key === last) return false;
    last = key;
    hose.visible = !!c;
    if (c) drawHose(hose, site, s, c.vehicleIds[0], c.service!.remaining);
    return true;
  };
}
function drawHose(
  g: ModelLayer,
  site: Site,
  s: GameState,
  id: string,
  remaining: number,
) {
  const p = sandConnection(s, id);
  if (!p) return;
  const t = Math.min(1, remaining / 3, (SERVICE_DURATION.sand - remaining) / 3);
  const start = point(0, 0, YARD_TOP + SAND_SPOUT - 0.18);
  const end = point(
    (p.x - site.track.x) * t,
    (p.y - site.track.y) * t,
    start.z - 0.05 + t * (p.z + RAIL_LEVEL - start.z + 0.05),
  );
  const shapes = [
    tube(start, end, 0.085, 0x726049),
    tube(end, point(end.x, end.y, end.z + 0.1), 0.103, 0x484742),
  ];
  gpuScope(() =>
    paintAssemblyParts(g, [
      { id: 'sand:hose', origin: point(), position: point(), angle: 0, shapes },
    ]),
  );
}
