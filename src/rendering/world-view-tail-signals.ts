import { setVehicleHeight } from './vehicle-height';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { FrameDraw } from './world-view-overlays';
import type { DisplayPool } from './display-pool';
import { trainTailPlacements } from './train-tail-placement';
import { placeTailParts } from './tail-signal-model';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';

export function drawTrainTailSignals(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  behind: DisplayPool<Container>,
) {
  const marks = trainTailPlacements(frame.s);
  for (const mark of marks)
    if (gpuActive()) drawTurned(mark, pool);
    else drawSplit(mark, pool, behind);
  pool.sweep();
  behind.sweep();
  frame.element.dataset.trainTailSignals = marks
    .map((m) => `${m.consistId}:${m.vehicleId}:${m.partId}:${m.end}`)
    .join(',');
}

type Mark = ReturnType<typeof trainTailPlacements>[number];
function drawTurned(mark: Mark, pool: DisplayPool<Container>) {
  const key = `${mark.vehicleId}/gpu/${JSON.stringify(mark.parts)}`;
  const object = pool.take(mark.consistId, key, () =>
    tailDrawing(placeTailParts(mark.parts, 0), mark.vehicleId),
  );
  object.position.set(mark.pose.x, mark.pose.y);
  turnObject(object, mark.pose.angle);
  setVehicleHeight(object, mark.pose.trackHeight, mark.pose.pitch);
}

function drawSplit(
  mark: Mark,
  pool: DisplayPool<Container>,
  behind: DisplayPool<Container>,
) {
  const yaw = (Math.round((mark.pose.angle * 180) / Math.PI) * Math.PI) / 180;
  const key = `${mark.vehicleId}/${yaw}/${JSON.stringify(mark.parts)}`;
  const parts = placeTailParts(mark.parts, yaw);
  for (const [layer, rear] of [
    [pool, false],
    [behind, true],
  ] as const) {
    const object = layer.take(mark.consistId, key, () =>
      tailDrawing(
        parts.filter((p) => p.position.y < 0 === rear),
        mark.vehicleId,
      ),
    );
    object.position.set(mark.pose.x, mark.pose.y);
  }
}

function tailDrawing(parts: PlacedPart[], vehicleId: string) {
  const root = new Container({ label: `train-tail:${vehicleId}` });
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, {}, true, false);
  root.addChild(g);
  return root;
}
