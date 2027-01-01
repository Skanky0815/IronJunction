import type { GameState } from '../shared/types';
import { openAt } from '../simulation/industries';
import { stateLevel } from '../levels/catalog';
import { renderVehiclePoses } from './render-vehicle-poses';
import type { LoaderSite } from './westhafen-grab';

export function loadingTarget(s: GameState, pivot: LoaderSite, cycle: number) {
  const site = pivot.source.site;
  const config = stateLevel(s)?.sites.find((i) => i.id === site);
  if (!config || !openAt(config.loading, s.time)) return;
  let inner = false,
    outer = false;
  for (const o of s.orders) {
    if (!loadingCoal(o, pivot)) continue;
    const pose = renderVehiclePoses(s).find((p) => p.id === o.vehicleId);
    if (
      !pose ||
      pose.offstage ||
      s.consists.find((c) => c.id === pose.consistId)?.speed !== 0
    )
      continue;
    const dx = pose.x - pivot.x,
      dy = pose.y - pivot.y;
    const x = dx * Math.cos(pivot.angle) + dy * Math.sin(pivot.angle);
    const y = dy * Math.cos(pivot.angle) - dx * Math.sin(pivot.angle);
    if (Math.abs(x) > s.vehicles[o.vehicleId].length / 2 - 1.1) continue;
    if (Math.abs(y) < 0.5) inner = true;
    if (Math.abs(y - 6) < 0.5) outer = true;
  }
  if (inner && outer) return cycle % 2 ? 6 : 0;
  if (inner) return 0;
  if (outer) return 6;
}

function loadingCoal(o: GameState['orders'][number], pivot: LoaderSite) {
  return (
    o.from === pivot.source.site &&
    o.commodity === 'Kohle' &&
    o.phase === 'working' &&
    o.operation === 'load' &&
    !o.held &&
    o.remaining > 0
  );
}
