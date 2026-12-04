import { Container, Graphics } from 'pixi.js';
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
  for (const mark of marks) {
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
  pool.sweep();
  behind.sweep();
  frame.element.dataset.trainTailSignals = marks
    .map((m) => `${m.consistId}:${m.vehicleId}:${m.partId}:${m.end}`)
    .join(',');
}

function tailDrawing(parts: PlacedPart[], vehicleId: string) {
  const root = new Container({ label: `train-tail:${vehicleId}` });
  const g = new Graphics();
  paintAssemblyParts(g, parts, true, {}, true, false);
  root.addChild(g);
  return root;
}
