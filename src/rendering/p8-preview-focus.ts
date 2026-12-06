import { locate } from '../simulation/track';
import { sample } from '../simulation/geometry';
import type { GameState } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { createCamera } from './world-view-camera';
export function p8PreviewPoint(s: GameState) {
  const train = s.consists.find((c) => c.id === s.express?.consistId);
  if (!train || train.offstage || !train.vehicleIds.length) return null;
  const length = train.vehicleIds.reduce(
    (sum, id) => sum + s.vehicles[id].length,
    0,
  );
  const p = locate(s.network, train.path, train.head - length / 2);
  return sample(s.network.edges[p.edgeId].geometry, p.distance);
}
export function deferredP8Focus(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
) {
  let focused = false;
  const setup = new URLSearchParams(location.search).get('aufstellung');
  const comparison = setup === 'loks-bahnhof';
  const enabled = comparison || setup?.startsWith('p8');
  return () => {
    if (!enabled || focused) return;
    const point = comparison
      ? locomotiveComparisonPoint(ctx.props.current.state)
      : p8PreviewPoint(ctx.props.current.state);
    if (!point) return;
    focused = true;
    camera.focus(
      point,
      Math.min(
        16,
        Math.min(ctx.element.clientWidth - 35, ctx.element.clientHeight - 100) /
          (comparison ? 55 : 170),
      ),
    );
  };
}

function locomotiveComparisonPoint(s: GameState) {
  const trains = s.consists.filter((c) =>
    c.status.startsWith('Lokvergleich ·'),
  );
  if (trains.length !== 4) return null;
  const points = trains.map((c) => {
    const p = locate(
      s.network,
      c.path,
      c.head - s.vehicles[c.vehicleIds[0]].length / 2,
    );
    return sample(s.network.edges[p.edgeId].geometry, p.distance);
  });
  return {
    x: points.reduce((v, p) => v + p.x, 0) / 4,
    y: points.reduce((v, p) => v + p.y, 0) / 4,
  };
}
