import type { Point } from '../shared/types';
import { updateVegetationVisibility } from './vegetation-visibility';
import { updateWoodlandGround } from './woodland-floor-layer';
import {
  MAX_SCALE,
  cameraBounds,
  clampToElement,
  elementMinimumScale,
  minimumScale,
} from './camera-bounds';
import { trackNameplates } from './world-view-types';
import type { CameraView, WorldContext } from './world-view-types';

export type Follow = {
  id: string | null;
  set: (id: string | null) => void;
};

export type Camera = {
  view: CameraView;
  follow: Follow;
  apply: () => void;
  fit: () => void;
  zoom: (factor: number, x?: number, y?: number) => void;
  focus: (point: Point, scale?: number) => void;
  pan: (dx: number, dy: number) => void;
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
      ctx.props.current.onFollow?.(id);
    },
  };
  return follow;
}

function focusOn(ctx: WorldContext, view: CameraView, point: Point, scale = 6) {
  view.scale = scale;
  view.tx = ctx.element.clientWidth / 2 - point.x * view.scale;
  view.ty = ctx.element.clientHeight / 2 - point.y * view.scale;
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

export function createCamera(ctx: WorldContext): Camera {
  const { element } = ctx;
  const view: CameraView = { scale: 1, tx: 0, ty: 0 };
  const follow = createFollow(ctx);
  const apply = () => applyCamera(ctx, view);
  const zoom = (
    factor: number,
    x = element.clientWidth / 2,
    y = element.clientHeight / 2,
  ) => {
    const min = elementMinimumScale(ctx.network, element);
    zoomAt(view, factor, { x, y, min });
    apply();
  };
  return {
    view,
    follow,
    apply,
    zoom,
    ...manualMoves(ctx, view, { follow, apply }),
  };
}

function fitView({ element, network }: WorldContext, view: CameraView) {
  const bounds = cameraBounds(network);
  const width = element.clientWidth,
    height = element.clientHeight;
  view.scale = minimumScale(bounds, width, height);
  view.tx = width / 2 - ((bounds.minX + bounds.maxX) / 2) * view.scale;
  view.ty = height / 2 - ((bounds.minY + bounds.maxY) / 2) * view.scale;
}

function applyCamera(ctx: WorldContext, view: CameraView) {
  const { element, layers } = ctx;
  clampToElement(view, ctx.network, element);
  const { scale, tx, ty } = view;
  layers.world.scale.set(scale);
  layers.world.position.set(tx, ty);
  updateNatureView(ctx, view);
  element.dataset.cameraScale = String(scale);
  element.dataset.cameraX = String(tx);
  element.dataset.cameraY = String(ty);
  layers.labels.visible = scale <= 2;
  placeBuildingPlates(ctx, { scale, tx, ty });
  placeTrackPlates(ctx, { scale, tx, ty });
  const meters =
    [1, 2, 5, 10, 20, 50, 100].filter((m) => m * scale <= 120).at(-1) ?? 1;
  ctx.props.current.onScale(meters);
  element.parentElement?.style.setProperty(
    '--scale-distance',
    `${scale * meters}px`,
  );
}

function updateNatureView(
  { element, layers }: WorldContext,
  { scale, tx, ty }: CameraView,
) {
  const viewport = {
    left: -tx / scale,
    top: -ty / scale,
    right: (element.clientWidth - tx) / scale,
    bottom: (element.clientHeight - ty) / scale,
  };
  element.dataset.visibleVegetationCount = String(
    updateVegetationVisibility(layers.woodland, viewport),
  );
  element.dataset.visibleWoodlandGround = String(
    updateWoodlandGround(layers.woodlandFloor, viewport),
  );
}

function placeBuildingPlates(ctx: WorldContext, { scale, tx, ty }: CameraView) {
  for (const plate of ctx.plates.buildings.current?.children ?? []) {
    const box = ctx.network.interlockings.find(
      (box) => box.id === (plate as HTMLElement).dataset.interlockingId,
    )!;
    (plate as HTMLElement).style.transform =
      `translate(${box.point.x * scale + tx}px,${(box.point.y + 5) * scale + ty}px) translate(-50%,-50%)`;
  }
}

function placeTrackPlates(ctx: WorldContext, { scale, tx, ty }: CameraView) {
  const rawRows = trackNameplates.map((p) => p.y * scale + ty);
  const rows: number[] = [];
  for (const y of rawRows)
    rows.push(Math.max(y, (rows.at(-1) ?? -Infinity) + 17));
  const shift = (rows[rows.length - 1] - rawRows[rawRows.length - 1]) / 2;
  for (const [i, plate] of Array.from(
    ctx.plates.tracks.current?.children ?? [],
  ).entries())
    (plate as HTMLElement).style.transform =
      `translate(${trackNameplates[i].x * scale + tx}px,${rows[i] - shift}px) translate(-50%,-50%)`;
}

export function watchResize(
  element: HTMLDivElement,
  camera: Camera,
  resizeCanvas: () => void,
) {
  let width = element.clientWidth,
    height = element.clientHeight;
  camera.view.scale = Math.min(1.15, width / 1100, height / 550);
  camera.view.tx = width / 2 - 650 * camera.view.scale;
  camera.view.ty = height / 2 - 350 * camera.view.scale;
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
