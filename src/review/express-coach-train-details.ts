import { ModelLayer } from '../rendering/model-layer';
import type { Container } from '../rendering/scene';
import { t11LampPosition } from '../rendering/t11-lamps';
import { point } from '../rendering/modular/assembly';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { tube } from '../rendering/platform-primitives';
import { expressAnchors } from '../rendering/express-coach-anchors';
import { placeTailParts, tailSignalPart } from '../rendering/tail-signal-model';
export function addExpressTrainLights(engine: Container) {
  const lamps = new ModelLayer({ label: 'express-review-train-lights' });
  paintAssemblyParts(lamps, [
    {
      id: 'express-train-lamps',
      origin: point(),
      position: point(),
      angle: 0,
      shapes: [-1, 1].map((side) => {
        const p = t11LampPosition(1, side);
        return tube(
          point(p.x + 0.111, p.y, p.z),
          point(p.x + 0.12, p.y, p.z),
          0.095,
          0xffedb5,
        );
      }),
    },
  ]);
  engine.addChild(lamps);
}
export function addExpressTrainTail(car: Container, end: number) {
  const anchors = expressAnchors('bc4u');
  const parts = [-1, 1].flatMap((side) => {
    const p = anchors[`tail:${end}:${side}`];
    const board = tailSignalPart('upper');
    return placeTailParts([board], end < 0 ? Math.PI : 0, p);
  });
  const drawing = new ModelLayer({ label: 'express-review-train-tail' });
  paintAssemblyParts(drawing, parts);
  car.addChild(drawing);
}
