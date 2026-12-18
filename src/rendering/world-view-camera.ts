import { FOLLOW_ANCHOR } from './camera-follow';
import type { Point } from '../shared/types';
import { interlockingNameplatePoint } from './interlocking-building-placement';
import { updateVegetationVisibility } from './vegetation-visibility';
import {
  MAX_SCALE,
  cameraBounds,
  clampToElement,
  elementMinimumScale,
  minimumScale,
  overviewScale,
} from './camera-bounds';
import { trackNameplates, trackPlateRows } from './track-nameplates';
import type { CameraView, WorldContext } from './world-view-types';
import {
  centerOn,
  toScreen,
  toScreenAt,
  visibleWorld,
} from './camera-transform';
import { RAIL_LEVEL } from './track-style';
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
  focus: (point: Point, scale?: number) => void;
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

function focusOn(ctx: WorldContext, view: CameraView, point: Point, scale = 6) {
  const min = elementMinimumScale(ctx.network, ctx.element, view.squash);
  view.scale = Math.max(min, scale);
  Object.assign(view, centerOn(view, point, ctx.element));
}

function manualMoves(
  ctx: WorldContext,
  view: CameraView,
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
    focus: manual((point: Point, scale?: number) =>
      focusOn(ctx, view, point, scale),
    ),
    pan: manual((dx: number, dy: number) => {
      view.tx += dx;
      view.ty += dy;
    }),
  };
}

function initialView(): Required<CameraView> {
  const start = { scale: 1, tx: 0, ty: 0, ...rememberedCamera().view };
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
  const view = initialView();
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

function fitView(ctx: WorldContext, view: CameraView) {
  const { element, network } = ctx;
  const bounds = cameraBounds(network);
  const width = element.clientWidth,
    height = element.clientHeight;
  if (network.stations?.[0]?.id === 'westhafen')
    return focusOn(ctx, view, { x: 85, y: 25 }, Math.max(5, width / 215));
  if (bounds.approach) {
    focusOn(
      ctx,
      view,
      { x: 270, y: -8 },
      elementMinimumScale(network, element, view.squash),
    );
    return;
  }
  view.scale = minimumScale(bounds, width, height, view.squash);
  const center = {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
  };
  Object.assign(view, centerOn(view, center, element));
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
    const p = toScreen(view, interlockingNameplatePoint(box));
    (plate as HTMLElement).style.transform =
      `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
  }
}

function placeTrackPlates(ctx: WorldContext, view: CameraView) {
  const screen = trackNameplates.map((p) =>
    toScreenAt(view, { x: p.x, y: p.y, z: RAIL_LEVEL }),
  );
  const rows = trackPlateRows(screen);
  for (const [i, plate] of Array.from(
    ctx.plates.tracks.current?.children ?? [],
  ).entries())
    (plate as HTMLElement).style.transform =
      `translate(${screen[i].x}px,${rows[i]}px) translate(-50%,-50%)`;
}

export const START_CENTER = { x: 600, y: 345 };

export function watchResize(
  element: HTMLDivElement,
  camera: Camera,
  resizeCanvas: () => void,
) {
  let width = element.clientWidth,
    height = element.clientHeight;
  if (!rememberedCamera().view) {
    camera.view.scale = overviewScale(width, camera.view.squash);
    Object.assign(camera.view, centerOn(camera.view, START_CENTER, element));
  }
  camera.apply();
  const observer = new ResizeObserver(() => {
    if (width !== element.clientWidth || height !== element.clientHeight) {
      width = element.clientWidth;
      height = element.clientHeight;
      resizeCanvas();
      camera.apply();
    }
  });
  observer.observe(element);
  return observer;
}
