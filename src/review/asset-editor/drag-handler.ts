import type { EditorContextValue } from './editor-context';
import type { DragEvent } from './viewport/viewport-drag';
import { applyDrag, dragAnchor, snapVector } from './editor-drag';
import { boundsCentre } from './editor-geometry';
import { point } from '../../rendering/modular/assembly';
import type { Vec3 } from '../../rendering/modular/assembly';

const edgeCentre = (ctx: EditorContextValue) =>
  ctx.derived.box ? { ...boundsCentre(ctx.derived.box), x: 0, y: 0 } : point();

function start(ctx: EditorContextValue, e: DragEvent) {
  if (e.handle.kind === 'anchor')
    ctx.dispatch({ type: 'anchor', id: e.handle.id });
  ctx.dispatch({ type: 'drag', phase: 'start' });
}

function moveAnchor(ctx: EditorContextValue, id: string, delta: Vec3) {
  const base = ctx.state.dragBase!;
  const at = ctx.asset.anchors(base)[id];
  if (at)
    ctx.dispatch({ type: 'dragMove', params: dragAnchor(base, id, at, delta) });
}

function movePart(ctx: EditorContextValue, e: DragEvent, delta: Vec3) {
  const { state, derived, dispatch } = ctx;
  const target = derived.target;
  if (!target) return;
  const centre = edgeCentre(ctx);
  const places = derived.placements;
  const result = applyDrag(state.dragBase!, target, {
    places,
    handle: e.handle,
    delta,
    centre,
  });
  if (!result.needsCopy)
    return dispatch({ type: 'dragMove', params: result.params });
  dispatch({ type: 'drag', phase: 'cancel' });
  const change = { ...result.pending!, centre };
  dispatch({ type: 'pendingCopy', pending: { target, change } });
}

export function handleDrag(ctx: EditorContextValue, e: DragEvent) {
  if (e.phase === 'start') return start(ctx, e);
  if (e.phase !== 'move') return ctx.dispatch({ type: 'drag', phase: e.phase });
  if (!ctx.state.dragBase) return;
  const delta = snapVector(e.delta, ctx.state.snapMm, e.alt);
  if (e.handle.kind === 'anchor') return moveAnchor(ctx, e.handle.id, delta);
  movePart(ctx, e, delta);
}
