import { Container, Graphics } from 'pixi.js';
import type { GameState, Network, Signal, Selection } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { advanceAngle } from './animation';
import { signalAspect } from '../simulation/signalling';
export function signalPoint(n: Network, s: Signal) {
  return offsetSample(
    n.edges[s.position.edgeId].geometry,
    s.position.distance,
    4 * s.position.direction,
  );
}
export type SignalDrawing = Map<
  string,
  { graphic: Graphics; angles: number[] }
>;
export function drawSignals(
  s: GameState,
  container: Container,
  selection: Selection,
  drawing: SignalDrawing,
  dt: number,
) {
  for (const signal of s.network.signals) {
    const p = signalPoint(s.network, signal),
      aspect = signalAspect(s, signal.id),
      clear = aspect !== 'halt';
    const targets = [
      clear ? -Math.PI / 4 : 0,
      aspect === 'diverging' ? -Math.PI / 4 : Math.PI / 2,
      clear ? -Math.PI / 4 : 0,
    ];
    let cached = drawing.get(signal.id);
    if (!cached) {
      cached = { graphic: new Graphics(), angles: [...targets] };
      drawing.set(signal.id, cached);
      container.addChild(cached.graphic);
    }
    cached.angles = cached.angles.map((a, i) =>
      advanceAngle(a, targets[i], dt),
    );
    const g = cached.graphic;
    g.clear();
    g.position.set(p.x, p.y);
    if (selection?.kind === 'signal' && selection.id === signal.id)
      g.roundRect(-2, -9, 8, 10, 1).stroke({ color: 0xf5d17f, width: 0.3 });
    if (signal.kind === 'semaphore') {
      g.moveTo(-0.25, 0)
        .lineTo(-0.25, -8)
        .lineTo(0.25, -8)
        .lineTo(0.25, 0)
        .stroke({ color: 0x536d58, width: 0.22 });
      for (let y = -7.5; y < 0; y += 1)
        g.moveTo(-0.25, y)
          .lineTo(0.25, y + 0.8)
          .stroke({ color: 0x6f8268, width: 0.12 });
      for (let i = 0; i < (signal.arms ?? 2); i++) {
        const angle = cached.angles[i],
          y = -7.5 + i * 2.2,
          x = 3.3 * Math.cos(angle),
          dy = 3.3 * Math.sin(angle);
        g.moveTo(0, y)
          .lineTo(x, y + dy)
          .stroke({ color: 0xa14e3a, width: 0.65 });
        g.moveTo(0, y)
          .lineTo(x, y + dy)
          .stroke({ color: 0xf5eed8, width: 0.32 });
        g.circle(x, y + dy, 0.25).fill(0xf5eed8);
      }
      g.circle(-0.2, -6.2, 0.35).fill(0x334a36);
    } else {
      g.moveTo(0, 0).lineTo(0, -3).stroke({ color: 0x577152, width: 0.4 });
      g.roundRect(-1.3, -4.6, 2.6, 2.6, 0.2).fill(0x344c39);
      g.circle(0, -3.3, 1).fill(0xf6efda);
      const a = cached.angles[2],
        x = 0.8 * Math.cos(a),
        y = 0.8 * Math.sin(a);
      g.moveTo(-x, -3.3 - y)
        .lineTo(x, -3.3 + y)
        .stroke({ color: 0x2a3c2e, width: 0.35 });
    }
  }
}
