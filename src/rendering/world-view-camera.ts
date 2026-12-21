import { FOLLOW_ANCHOR } from './camera-follow';
import type { Point } from '../shared/types';
import { interlockingNameplatePoint } from './interlocking-building-placement';
import { updateVegetationVisibility } from './vegetation-visibility';
import {
  MAX_SCALE,
  centeredScale,
  clampToElement,
  elementMinimumScale,
  stationFrame,
} from './camera-bounds';
import { trackNameplates, trackPlateRows } from './track-nameplates';
import type { CameraView, WorldContext } from './world-view-types';
import {
  centerOn,
  toWorld,
  toScreenAt,
  visibleWorld,
} from './camera-transform';
import { drawTrackAreas } from './world-view-track-areas';
import { placeEquipmentPlates } from './equipment-nameplates';
import { orientNumberPlates } from './world-view-trains';
import { groundSquash, viewAngle, viewElevation } from './modular/assembly';
import { createRotation, rememberedCamera } from './world-view-rotation';

export type Follow = {
  id: string | null;
  set: (id: string | null) => void;
};

export type Camera = {
  view: Required<CameraView>;
  follow: Follow;
  apply: () => void;
  fit: () => void;
  zoom: (factor: number, x?: number, y?: number) => void;
  focus: (point: Point, scale?: number, center?: boolean) => void;
  pan: (dx: number, dy: number) => void;
  rotate: (step: number) => void;
  spin: (angle: number) => void;
  settle: () => void;
  tilt: (step: number) => void;
};

function zoomAt(
  view: CameraView,
  factor: number,
  { x, y, min }: { x: number; y: number; min: number },
) {
  const next = Math.max(min, Math.min(MAX_SCALE, view.scale * factor));
  view.tx = x - ((x - view.tx) * next) / view.scale;
  view.ty = y - ((y - view.ty) * next) / view.scale;
  view.scale = next;
}

function createFollow(ctx: WorldContext): Follow {
  const follow: Follow = {
    id: null,
    set: (id) => {
      if (follow.id === id) return;
      follow.id = id;
      ctx.element.dataset.follow = id ?? '';
      ctx.element.dataset.followMoving = String(!!id);
      ctx.props.current.onFollow?.(id);
    },
  };
  ctx.element.dataset.follow = '';
  return follow;
}

function focusOn(
  ctx: WorldContext,
  view: CameraView,
  point: Point,
  scale = 6,
  center = false,
) {
  const min = elementMinimumScale(ctx.network, ctx.element, view.squash);
  view.scale = Math.max(min, scale);
  if (center) view.scale = centeredScale(ctx.network, view, ctx.element, point);
  Object.assign(view, centerOn(view, point, ctx.element));
}

function manualMoves(
  ctx: WorldContext,
  view: Required<CameraView>,
  { follow, apply }: { follow: Follow; apply: () => void },
) {
  const manual =
    <A extends unknown[]>(move: (...args: A) => void) =>
    (...args: A) => {
      follow.set(null);
      move(...args);
      apply();
    };
  return {
    fit: manual(() => fitView(ctx, view)),
    focus: manual((point: Point, scale?: number, center?: boolean) =>
      focusOn(ctx, view, point, scale, center),
    ),
    pan: manual((dx: number, dy: number) => {
      view.tx += dx;
      view.ty += dy;
    }),
  };
}

function initialView(network: WorldContext['network']): Required<CameraView> {
  const start = { scale: 1, tx: 0, ty: 0, ...rememberedCamera(network).view };
  const elevation = viewElevation();
  return {
    ...start,
    rotation: viewAngle(),
    elevation,
    squash: groundSquash(elevation),
  };
}

function zoomPoint(
  element: HTMLElement,
  following: boolean,
  x = element.clientWidth / 2,
  y = element.clientHeight / 2,
) {
  if (!following) return { x, y };
  return {
    x: element.clientWidth * FOLLOW_ANCHOR.x,
    y: element.clientHeight * FOLLOW_ANCHOR.y,
  };
}

export function createCamera(ctx: WorldContext): Camera {
  const { element } = ctx;
  const view = initialView(ctx.network);
  const follow = createFollow(ctx);
  const apply = () => applyCamera(ctx, view);
  const zoom = (factor: number, x?: number, y?: number) => {
    const min = elementMinimumScale(ctx.network, element, view.squash);
    const at = zoomPoint(element, follow.id !== null, x, y);
    zoomAt(view, factor, { x: at.x, y: at.y / view.squash, min });
    apply();
  };
  const camera: Camera = {
    view,
    follow,
    apply,
    zoom,
    ...manualMoves(ctx, view, { follow, apply }),
    rotate: (step) => turn.rotate(step),
    spin: (angle) => turn.spin(angle),
    settle: () => turn.settle(),
    tilt: (step) => turn.tilt(step),
  };
  const turn = createRotation(ctx, camera);
  return camera;
}

function fitView(
  ctx: WorldContext,
  view: Required<CameraView>,
  initial = false,
) {
  const { element, network } = ctx;
  const frame = stationFrame(
    network,
    element.clientWidth,
    element.clientHeight,
    view.squash,
    initial,
  );
  focusOn(ctx, view, frame.point, frame.scale);
}

const degrees = (a: number) => String(Math.round((a * 180) / Math.PI));
function publishCamera(element: HTMLElement, view: Required<CameraView>) {
  Object.assign(element.dataset, {
    cameraScale: String(view.scale),
    cameraX: String(view.tx),
    cameraY: String(view.ty),
    cameraTurn: String(view.rotation),
    cameraSquash: String(view.squash),
    cameraTilt: String(view.elevation),
    cameraRotation: degrees(view.rotation),
    cameraElevation: degrees(view.elevation),
  });
}

function applyCamera(ctx: WorldContext, view: Required<CameraView>) {
  const { element, layers } = ctx;
  clampToElement(view, ctx.network, element);
  const { scale, tx, ty } = view;
  layers.world.scale.set(scale);
  layers.world.position.set(tx, ty);
  layers.world.rotation = view.rotation;
  ctx.app.stage.scale.y = view.squash;
  for (const label of layers.labels.children) label.rotation = -view.rotation;
  updateNatureView(ctx, view);
  publishCamera(element, view);
  layers.labels.visible = scale <= 2;
  placeBuildingPlates(ctx, view);
  drawTrackAreas(ctx, view);
  placeTrackPlates(ctx, view);
  placeEquipmentPlates(ctx, view);
  orientNumberPlates(view);
  const meters =
    [1, 2, 5, 10, 20, 50, 100].filter((m) => m * scale <= 120).at(-1) ?? 1;
  ctx.props.current.onScale(meters);
  element.parentElement?.style.setProperty(
    '--scale-distance',
    `${scale * meters}px`,
  );
}

function updateNatureView({ element, layers }: WorldContext, view: CameraView) {
  const viewport = visibleWorld(view, element);
  element.dataset.visibleVegetationCount = String(
    updateVegetationVisibility(layers.woodland, viewport),
  );
}

function placeBuildingPlates(ctx: WorldContext, view: CameraView) {
  for (const plate of ctx.plates.buildings.current?.children ?? []) {
    const box = ctx.network.interlockings.find(
      (box) => box.id === (plate as HTMLElement).dataset.interlockingId,
    )!;
    const p = toScreenAt(view, interlockingNameplatePoint(ctx.network, box));
    (plate as HTMLElement).style.transform =
      `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
  }
}

function placeTrackPlates(ctx: WorldContext, view: CameraView) {
  const screen = trackNameplates(ctx.network).map((p) => ({
    ...toScreenAt(view, p),
    group: p.group,
  }));
  const rows = trackPlateRows(screen);
  for (const [i, plate] of Array.from(
    ctx.plates.tracks.current?.children ?? [],
  ).entries())
    if (screen[i])
      (plate as HTMLElement).style.transform =
        `translate(${screen[i].x}px,${rows[i]}px) translate(-50%,-50%)`;
}

export function watchResize(
  ctx: WorldContext,
  camera: Camera,
  resizeCanvas: () => void,
) {
  const { element, network } = ctx;
  let width = element.clientWidth,
    height = element.clientHeight;
  if (!rememberedCamera(network).view) fitView(ctx, camera.view, true);
  camera.apply();
  const observer = new ResizeObserver(() => {
    if (width !== element.clientWidth || height !== element.clientHeight) {
      const center = toWorld(camera.view, { x: width / 2, y: height / 2 });
      if (ctx.props.current.selection?.kind === 'interlocking')
        Object.assign(camera.view, centerOn(camera.view, center, element));
      width = element.clientWidth;
      height = element.clientHeight;
      resizeCanvas();
      camera.apply();
    }
  });
  observer.observe(element);
  return observer;
}
