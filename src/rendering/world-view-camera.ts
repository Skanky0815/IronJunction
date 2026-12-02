import type { Point } from '../shared/types';
import { updateTreeVisibility } from './tree-art';
import { trackNameplates } from './world-view-types';
import type { CameraView, WorldContext } from './world-view-types';

export type Camera = {
  view: CameraView;
  apply: () => void;
  fit: () => void;
  zoom: (factor: number, x?: number, y?: number) => void;
  focus: (point: Point, scale?: number) => void;
  pan: (dx: number, dy: number) => void;
};

function zoomAt(view: CameraView, factor: number, x: number, y: number) {
  const next = Math.max(0.35, Math.min(32, view.scale * factor));
  view.tx = x - ((x - view.tx) * next) / view.scale;
  view.ty = y - ((y - view.ty) * next) / view.scale;
  view.scale = next;
}

export function createCamera(ctx: WorldContext): Camera {
  const { element } = ctx;
  const view: CameraView = { scale: 1, tx: 0, ty: 0 };
  const apply = () => applyCamera(ctx, view);
  const zoom = (
    factor: number,
    x = element.clientWidth / 2,
    y = element.clientHeight / 2,
  ) => {
    zoomAt(view, factor, x, y);
    apply();
  };
  const focus = (point: Point, scale = 6) => {
    view.scale = scale;
    view.tx = element.clientWidth / 2 - point.x * view.scale;
    view.ty = element.clientHeight / 2 - point.y * view.scale;
    apply();
  };
  const fit = () => {
    fitView(ctx, view);
    apply();
  };
  const pan = (dx: number, dy: number) => {
    view.tx += dx;
    view.ty += dy;
    apply();
  };
  return { view, apply, fit, zoom, focus, pan };
}

function fitView({ element, network }: WorldContext, view: CameraView) {
  const points = Object.values(network.nodes)
    .filter((node) => node.id !== 'eastBoundary')
    .map((node) => node.point);
  const minX = Math.min(...points.map((p) => p.x)) - 60;
  const maxX = Math.max(...points.map((p) => p.x)) + 60;
  const minY = Math.min(...points.map((p) => p.y)) - 80;
  const maxY = Math.max(...points.map((p) => p.y)) + 80;
  const worldWidth = maxX - minX;
  const worldHeight = maxY - minY;
  view.scale = Math.min(
    element.clientWidth / worldWidth,
    element.clientHeight / worldHeight,
  );
  view.tx =
    (element.clientWidth - worldWidth * view.scale) / 2 - minX * view.scale;
  view.ty =
    (element.clientHeight - worldHeight * view.scale) / 2 - minY * view.scale;
}

function applyCamera(ctx: WorldContext, { scale, tx, ty }: CameraView) {
  const { element, layers } = ctx;
  layers.world.scale.set(scale);
  layers.world.position.set(tx, ty);
  element.dataset.visibleTreeCount = String(
    updateTreeVisibility(layers.woodland, {
      left: -tx / scale,
      top: -ty / scale,
      right: (element.clientWidth - tx) / scale,
      bottom: (element.clientHeight - ty) / scale,
    }),
  );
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
