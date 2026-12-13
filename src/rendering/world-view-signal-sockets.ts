import { ModelLayer } from './model-layer';
import { placeAssembly, point } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { box } from './platform-primitives';
import { signalLift, signalPoint } from './signal-placement';
import type { WorldContext } from './world-view-types';

const SOCKET = { half: 0.3, color: 0xa39a84 };

export function drawSignalSockets(ctx: WorldContext) {
  const parts = ctx.network.signals.map((signal) => {
    const p = signalPoint(ctx.network, signal),
      h = signalLift(ctx.network, signal),
      s = SOCKET.half;
    return {
      id: `signal-socket:${signal.id}`,
      origin: point(p.x, p.y),
      shapes: [box(-s, -s, 0, s * 2, s * 2, h, SOCKET.color, 'platformStone')],
    };
  });
  const g = new ModelLayer({ label: 'signal-sockets' });
  paintAssemblyParts(
    g,
    placeAssembly({ id: 'signal-sockets', parts }, {}),
    true,
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    true,
    false,
  );
  ctx.layers.signalLayer.addChild(g);
}
