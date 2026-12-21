import { pavedDeck } from './crossing-deck';
import { pavedGates, liftGate } from './paved-crossing';
import { placeAssembly } from './modular/assembly';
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
import {
  roadCrossings,
  type CrossingGroup,
  type RoadCrossingSite as Site,
} from './road-crossing-site';
import { roadCrossingMotion } from './road-crossing-state';
import { visibleNear } from './camera-transform';
import type { CameraView, WorldContext } from './world-view-types';
import type { PlacedPart } from './modular/assembly';

const moving = crossingMovingPart;
const included = (p: PlacedPart) =>
  !['crossing:road', 'crossing:planks'].includes(p.id);

const closedParts = (site: Site) =>
  placedCrossingParts('complete', 0, site.angle, undefined, site.width);

type Crossing = ReturnType<typeof buildCrossing>;

export function createRoadCrossing(ctx: WorldContext) {
  const crossings = roadCrossings(ctx.network).map((group) =>
    buildCrossing(ctx, group),
  );
  if (!crossings.length) return () => false;
  return (s: GameState, view: CameraView, time: number) => {
    let changed = false;
    for (const c of crossings)
      changed = updateCrossing(c, s, view, time) || changed;
    ctx.element.dataset.roadCrossing = crossings
      .map((c) => crossingStatus(c.previous!))
      .join(',');
    return changed;
  };
}

function buildCrossing(
  ctx: WorldContext,
  { site, second, spacing, paving }: CrossingGroup,
) {
  const { root, raised, palette, rotate, base } = crossingParts(
    ctx,
    site,
    spacing,
    paving,
  );
  const [fixed, dynamic] = [new ModelLayer(), new ModelLayer()];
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
    rotate,
    palette,
    attendantAngle: paving ? 0 : site.angle,
    ...initialMotion(),
  };
}
function initialMotion() {
  type Frame = ReturnType<typeof roadCrossingMotion>;
  return {
    previous: undefined as Frame | undefined,
    last: undefined as Frame | undefined,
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
    c.attendantAngle,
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
function crossingParts(
  ctx: WorldContext,
  site: Site,
  spacing: number,
  paving: CrossingGroup['paving'],
) {
  const paved = paving ? { ...site, spacing, paving } : undefined;
  const root = new Container({ label: 'road-crossing' });

  const raised = (p: PlacedPart) =>
    paved ? liftGate(paved, p) : liftCrossingPart(ctx.network, site, p);
  const parts = paved ? pavedGates(0, paved) : closedParts(site);
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const rotate = crossingRotors(
    root,
    parts.filter(moving).map(raised),
    palette,
  );
  const base = parts.filter((p) => included(p) && !moving(p)).map(raised);
  if (paved)
    base.push(
      ...placeAssembly({ id: 'deck', parts: [pavedDeck(paved)] }, {}).map(
        (p) => ({ ...p, angle: site.angle }),
      ),
    );
  return { root, raised, palette, rotate, base };
}
