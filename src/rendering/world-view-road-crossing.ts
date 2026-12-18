import {
  accessCrossings,
  accessGates,
  liftAccessGate,
} from './westhafen-gates';
import { crossingRotors } from './crossing-animation';
import { gpuScope } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { liftCrossingPart } from './road-crossing-ground';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import { paintAssemblyParts } from './modular/drawing';
import {
  crossingMovingPart,
  placedCrossingParts,
  placedCrossingAttendant,
} from './crossing-study-model';
import { addCrossingWarningText } from './crossing-warning-drawing';
import { roadCrossingSite } from './road-crossing-site';
import { roadCrossingMotion } from './road-crossing-state';
import type { RoadCrossingMotion } from './road-crossing-state';
import { visibleNear } from './camera-transform';
import type { CameraView, WorldContext } from './world-view-types';
import type { PlacedPart } from './modular/assembly';

const moving = crossingMovingPart;
const included = (p: PlacedPart) =>
  !['crossing:road', 'crossing:planks'].includes(p.id);

type Site = NonNullable<ReturnType<typeof roadCrossingSite>>;
const closedParts = (site: Site) =>
  placedCrossingParts('complete', 0, site.angle, undefined, site.width);

type Crossing = ReturnType<typeof buildCrossing>;

export function createRoadCrossing(ctx: WorldContext) {
  const access = accessCrossings(ctx.network);
  const site = access?.[0] ?? roadCrossingSite(ctx.network);
  if (!site) return () => false;
  const crossing = buildCrossing(ctx, site, access?.[1]);
  return (s: GameState, view: CameraView, time: number) =>
    updateCrossing(crossing, s, view, time);
}

function buildCrossing(ctx: WorldContext, site: Site, second?: Site) {
  const root = new Container({ label: 'road-crossing' });
  const [fixed, dynamic] = [new ModelLayer(), new ModelLayer()];
  const raised = (p: PlacedPart) =>
    second ? liftAccessGate(p) : liftCrossingPart(ctx.network, site, p);
  const parts = second ? accessGates(0) : closedParts(site);
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const rotate = crossingRotors(
    root,
    parts.filter(moving).map(raised),
    palette,
  );
  const base = parts.filter((p) => included(p) && !moving(p)).map(raised);
  paint(fixed, base, ctx);
  root.addChild(fixed, dynamic);
  addCrossingWarningText(root, base);
  mountCrossing(ctx, root, site);
  return {
    ctx,
    root,
    dynamic,
    site,
    second,
    raised,
    previous: undefined as RoadCrossingMotion | undefined,
    rotate,
    palette,
    last: undefined as ReturnType<typeof roadCrossingMotion> | undefined,
  };
}

function updateCrossing(
  c: Crossing,
  s: GameState,
  view: CameraView,
  time: number,
) {
  const frame = roadCrossingMotion(s, c.site, c.previous, time, c.second);
  c.previous = frame;
  const visible = visibleNear(view, c.ctx.element, c.site, 28);
  const changed = c.root.visible !== visible;
  c.root.visible = visible;
  c.ctx.element.dataset.roadCrossing = crossingStatus(frame);
  const { open, attendant } = frame;
  if (
    !visible ||
    (c.last?.open === open &&
      c.last.attendant.visible === attendant.visible &&
      c.last.attendant.working === attendant.working)
  )
    return changed;
  c.last = frame;
  c.rotate(open, attendant.crank);
  c.dynamic.visible = attendant.visible;
  if (attendant.visible) drawAttendant(c, attendant);
  return true;
}

function drawAttendant(
  c: Crossing,
  attendant: ReturnType<typeof roadCrossingMotion>['attendant'],
) {
  const parts = placedCrossingAttendant(
    attendant,
    c.site.angle,
    c.site.width,
  ).map(c.raised);
  gpuScope(() => {
    if (!poseAssembly(c.dynamic, parts, c.palette))
      paint(c.dynamic, parts, c.ctx);
  });
}

function crossingStatus(frame: ReturnType<typeof roadCrossingMotion>) {
  if (frame.occupied) return 'occupied';
  return frame.open === 0 ? 'closed' : frame.open === 1 ? 'open' : 'moving';
}

function paint(g: ModelLayer, parts: PlacedPart[], ctx: WorldContext) {
  paintAssemblyParts(
    g,
    parts,
    true,
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    true,
    false,
  );
}

function mountCrossing(ctx: WorldContext, root: Container, site: Site) {
  root.position.set(site.x, site.y);
  ctx.layers.signalLayer.addChild(root);
}
