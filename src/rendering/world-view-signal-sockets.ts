import { heightAt } from '../simulation/track-height';
import { ModelLayer } from './model-layer';
import { placeAssembly, point } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { box } from './platform-primitives';
import { signalLift, signalPoint } from './signal-placement';
import type { WorldContext } from './world-view-types';
import type { Signal } from '../shared/types';

const SOCKET = { half: 0.3, color: 0xa39a84 };

function socketPart(network: WorldContext['network'], signal: Signal) {
  const p = signalPoint(network, signal),
    h = signalLift(network, signal),
    { edgeId, distance } = signal.position,
    base = heightAt(network.edges[edgeId].geometry, distance),
    s = SOCKET.half;
  return {
    id: `signal-socket:${signal.id}`,
    origin: point(p.x, p.y),
    shapes: [
      box(-s, -s, base, s * 2, s * 2, h - base, SOCKET.color, 'platformStone'),
    ],
  };
}

export function drawSignalSockets(ctx: WorldContext) {
  const parts = ctx.network.signals.map((signal) =>
    socketPart(ctx.network, signal),
  );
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
