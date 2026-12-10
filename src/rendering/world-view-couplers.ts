import { eventToWorld, liftedGround } from './camera-transform';
import { RAIL_LEVEL } from './track-style';
import { COUPLING_PIN_Z } from './screw-coupling-model';
import { Graphics } from 'pixi.js';
import type { Consist, GameState, Point, Selection } from '../shared/types';
import { cargoBusy } from '../simulation/cargo';
import { automaticConsist } from '../simulation/freight';
import { couplerPoints } from '../simulation/couplers';
import type { CouplerPoint } from '../simulation/couplers';
import type { Camera } from './world-view-camera';
import type {
  CameraView,
  PointerAction,
  WorldContext,
} from './world-view-types';

export const COUPLER_MIN_SCALE = 2.5;
const COLORS = { split: 0xb7472a, couple: 0x2f6b3f };

function handleable(s: GameState, c: Consist) {
  return !(
    c.offstage ||
    c.speed !== 0 ||
    c.target !== null ||
    c.service ||
    automaticConsist(s, c) ||
    cargoBusy(s, c) ||
    s.reservations.some((r) => r.consistId === c.id)
  );
}

export function selectedCouplers(s: GameState, selection: Selection) {
  if (selection?.kind !== 'vehicle') return [];
  const c = s.consists.find((c) => c.vehicleIds.includes(selection.id));
  if (!c || !handleable(s, c)) return [];
  return couplerPoints(s).filter((p) => p.consistIds.includes(c.id));
}

const COUPLER_Z = RAIL_LEVEL + COUPLING_PIN_Z;

export function liftedCouplers(
  points: CouplerPoint[],
  view: CameraView,
): CouplerPoint[] {
  return points.map((p) => ({
    ...p,
    ...liftedGround(view, { x: p.x, y: p.y, z: COUPLER_Z }),
  }));
}

function hitRadius(scale: number) {
  return Math.max(0.6, 9 / scale);
}

export function couplerAt(ctx: WorldContext, p: Point, view: CameraView) {
  const { scale } = view;
  if (scale < COUPLER_MIN_SCALE) return null;
  const { state, selection } = ctx.props.current;
  return (
    liftedCouplers(selectedCouplers(state, selection), view)
      .map((c) => ({ c, d: Math.hypot(c.x - p.x, c.y - p.y) }))
      .filter((x) => x.d < hitRadius(scale))
      .sort((a, b) => a.d - b.d)[0]?.c ?? null
  );
}

function paint(
  g: Graphics,
  points: CouplerPoint[],
  hovered: string,
  scale: number,
) {
  g.clear();
  for (const p of points) {
    const active = p.key === hovered;
    const radius = (active ? 7 : 5) / scale;
    g.circle(p.x, p.y, radius)
      .fill({ color: 0xf6f1e4, alpha: 0.95 })
      .stroke({ color: COLORS[p.kind], width: (active ? 3 : 2) / scale });
    g.circle(p.x, p.y, radius * 0.4).fill(COLORS[p.kind]);
  }
}

function publish(element: HTMLElement, points: CouplerPoint[]) {
  element.dataset.couplers = points
    .map((p) => `${p.key}@${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ');
}

export function createCouplers(ctx: WorldContext) {
  const g = new Graphics({ eventMode: 'none' });
  const { world, dynamic } = ctx.layers;
  world.addChildAt(g, world.getChildIndex(dynamic) + 1);
  let last = '';
  return (s: GameState, view: CameraView) => {
    const { selection, showCouplers } = ctx.props.current;
    const points =
      view.scale >= COUPLER_MIN_SCALE
        ? liftedCouplers(selectedCouplers(s, selection), view)
        : [];
    const hovered = ctx.element.dataset.hoveredCoupler ?? '';
    const visible = showCouplers !== false;
    const key = `${view.scale}|${visible}|${hovered}|${points.map((p) => `${p.key}@${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(' ')}`;
    if (key === last) return false;
    last = key;
    paint(g, visible ? points : [], hovered, view.scale);
    publish(ctx.element, points);
    return true;
  };
}

export function hoverCoupler(
  ctx: WorldContext,
  camera: Camera,
  e: PointerEvent,
) {
  const p = eventToWorld(camera.view, ctx.element, e);
  const hit = couplerAt(ctx, p, camera.view);
  ctx.element.dataset.hoveredCoupler = hit?.key ?? '';
  if (!hit) return false;
  if (!couplerAction(ctx.props.current.state, hit))
    ctx.app.canvas.title = 'Kuppeln gerade nicht möglich';
  ctx.app.canvas.style.cursor = 'pointer';
  return true;
}

export function couplerAction(
  s: GameState,
  point: CouplerPoint,
): PointerAction | null {
  if (point.kind === 'split') return { kind: 'detach', title: 'Hier trennen' };
  const ready = point.consistIds.every((id) => {
    const c = s.consists.find((x) => x.id === id);
    return !!c && handleable(s, c);
  });
  return ready ? { kind: 'couple', title: 'Wagen ankuppeln' } : null;
}

export function hoveredCouplerAction(
  ctx: WorldContext,
  p: Point,
  view: CameraView,
) {
  const hit = couplerAt(ctx, p, view);
  return hit && couplerAction(ctx.props.current.state, hit);
}

export function clickCoupler(ctx: WorldContext, p: Point, view: CameraView) {
  const hit = couplerAt(ctx, p, view);
  if (!hit) return false;
  ctx.props.current.onCommand(hit.command);
  return true;
}
