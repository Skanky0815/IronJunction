import { sample } from '../simulation/geometry';
import { loadingZone } from '../simulation/loading-zones';
import {
  HARBOUR_SITES,
  harbourNetwork,
} from '../simulation/westhafen-industries';
import type { IndustryId, Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { INDUSTRIES } from '../simulation/industries';
import { INDUSTRY_AREAS, KLEINWALDE_AREAS } from './industry-areas';
import { falkenriedLayout } from './world-view-level';

export function industryFocusPoint(
  network: Network,
  id: IndustryId,
): Point | null {
  if (harbourNetwork(network)) {
    const site = HARBOUR_SITES.find((x) => x === id);
    if (!site) return null;
    const zone = loadingZone(network, site);
    return sample(network.edges[site].geometry, (zone.low + zone.high) / 2);
  }
  if (network.edges.kwRamp) {
    const area = KLEINWALDE_AREAS.find((a) => a.id === id);
    return area ? { x: area.x + area.w / 2, y: area.y + area.h / 2 } : null;
  }
  const config = INDUSTRIES.find((i) => i.id === id);
  if (!config || config.external) return null;
  if (id === 'bw') return coalCraneSites(network)[0]?.track ?? null;
  if (!falkenriedLayout()) return null;
  const area = INDUSTRY_AREAS.find((a) => a.id === id);
  return area ? { x: area.x, y: area.y } : null;
}
