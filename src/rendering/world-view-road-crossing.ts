import { liftCrossingPart } from './road-crossing-ground';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import { paintAssemblyParts } from './modular/drawing';
import {
  crossingMovingPart,
  placedCrossingParts,
  placedCrossingMovingParts,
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

type Crossing = ReturnType<typeof buildCrossing>;

export function createRoadCrossing(ctx: WorldContext) {
  const site = roadCrossingSite(ctx.network);
  if (!site) return () => false;
  const crossing = buildCrossing(ctx, site);
  return (s: GameState, view: CameraView) => updateCrossing(crossing, s, view);
}

function buildCrossing(
  ctx: WorldContext,
  site: NonNullable<ReturnType<typeof roadCrossingSite>>,
) {
  const root = new Container({ label: 'road-crossing' });
  const [fixed, dynamic] = [new ModelLayer(), new ModelLayer()];
  const raised = (p: PlacedPart) => liftCrossingPart(ctx.network, site, p);
  const parts = placedCrossingParts(
    'complete',
    1,
    site.angle,
    undefined,
    site.width,
  );
  const base = parts.filter((p) => included(p) && !moving(p)).map(raised);
  paint(fixed, base, ctx);
  root.addChild(fixed, dynamic);
  addCrossingWarningText(root, base);
  root.position.set(site.x, site.y);
  ctx.layers.signalLayer.addChild(root);
  return {
    ctx,
    root,
    dynamic,
    site,
    raised,
    previous: undefined as RoadCrossingMotion | undefined,
    key: '',
  };
}

function updateCrossing(c: Crossing, s: GameState, view: CameraView) {
  const frame = roadCrossingMotion(s, c.site, c.previous);
  c.previous = frame;
  const visible = visibleNear(view, c.ctx.element, c.site, 28);
  const changed = c.root.visible !== visible;
  c.root.visible = visible;
  c.ctx.element.dataset.roadCrossing = crossingStatus(frame);
  const key = JSON.stringify([
    Math.round(frame.open * 120),
    frame.attendant.visible,
    frame.attendant.working,
  ]);
  if (!visible || c.key === key) return changed;
  c.key = key;
  const parts = placedCrossingMovingParts(
    frame.open,
    c.site.angle,
    frame.attendant,
    c.site.width,
  );
  paint(c.dynamic, parts.filter(moving).map(c.raised), c.ctx);
  return true;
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
