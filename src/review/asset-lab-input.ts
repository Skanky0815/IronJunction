import { isRailVehicle } from './asset-lab-catalogue';
import { clickLabHandSwitch } from './asset-lab-hand-switch';
import type { LabAsset, LabState } from './asset-lab-state';
import { saveAssets } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

type Drag = {
  id: string | null;
  x: number;
  y: number;
  startX: number;
  startY: number;
};
function canvasPoint(event: PointerEvent, view: LabView) {
  const box = view.app.canvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}
function worldPoint(
  p: { x: number; y: number },
  state: LabState,
  view: LabView,
) {
  return {
    x: (p.x - view.app.screen.width / 2 - state.panX) / state.zoom,
    y: (p.y - view.app.screen.height / 2 - state.panY) / state.zoom,
  };
}
function pick(p: { x: number; y: number }, assets: LabAsset[], view: LabView) {
  return [...assets]
    .reverse()
    .find((a) => view.hits.get(a.id)?.getBounds().containsPoint(p.x, p.y));
}
function moveAsset(a: LabAsset, p: { x: number; y: number }, state: LabState) {
  a.x = Math.max(-80, Math.min(80, Math.round(p.x * 4) / 4));
  a.y =
    state.snap && isRailVehicle(a.kind)
      ? 0
      : Math.max(-20, Math.min(20, Math.round(p.y * 4) / 4));
}

function beginDrag(e: PointerEvent, view: LabView, state: LabState): Drag {
  view.app.canvas.focus({ preventScroll: true });
  const p = canvasPoint(e, view),
    w = worldPoint(p, state, view),
    asset = pick(p, state.assets, view);
  state.selected = asset?.id ?? null;
  view.app.canvas.setPointerCapture(e.pointerId);
  return {
    id: asset?.id ?? null,
    x: w.x,
    y: w.y,
    startX: asset?.x ?? state.panX,
    startY: asset?.y ?? state.panY,
  };
}
function continueDrag(
  e: PointerEvent,
  drag: Drag,
  view: LabView,
  state: LabState,
) {
  const p = worldPoint(canvasPoint(e, view), state, view);
  const a = state.assets.find((a) => a.id === drag.id);
  if (a)
    moveAsset(
      a,
      { x: drag.startX + p.x - drag.x, y: drag.startY + p.y - drag.y },
      state,
    );
  else {
    state.panX += (p.x - drag.x) * state.zoom;
    state.panY += (p.y - drag.y) * state.zoom;
  }
}
export function attachLabPointer(
  view: LabView,
  state: LabState,
  update: () => void,
) {
  const canvas = view.app.canvas;
  let drag: Drag | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = beginDrag(e, view, state);
    update();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      continueDrag(e, drag, view, state);
      update();
    }
  });
  const end = (e: PointerEvent) => {
    finishDrag(e, drag, view, state, update);
    drag = null;
    saveAssets(state);
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  attachWheel(view, state, update);
}
function finishDrag(
  e: PointerEvent,
  drag: Drag | null,
  view: LabView,
  state: LabState,
  update: () => void,
) {
  if (!drag || e.type !== 'pointerup' || e.button !== 0) return;
  const p = worldPoint(canvasPoint(e, view), state, view);
  if (Math.hypot(p.x - drag.x, p.y - drag.y) * state.zoom > 4) return;
  clickLabHandSwitch(state, p, update);
}
function attachWheel(view: LabView, state: LabState, update: () => void) {
  view.app.canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      state.zoom = Math.max(
        4,
        Math.min(192, state.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)),
      );
      update();
    },
    { passive: false },
  );
}
