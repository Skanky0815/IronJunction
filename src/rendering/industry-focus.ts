import type { IndustryId, Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { INDUSTRIES } from '../simulation/industries';
import { INDUSTRY_AREAS } from './industry-areas';
import { falkenriedLayout } from './world-view-level';

export function industryFocusPoint(
  network: Network,
  id: IndustryId,
): Point | null {
  const config = INDUSTRIES.find((i) => i.id === id);
  if (!config || config.external) return null;
  if (id === 'bw') return coalCraneSites(network)[0]?.track ?? null;
  if (!falkenriedLayout()) return null;
  const area = INDUSTRY_AREAS.find((a) => a.id === id);
  return area ? { x: area.x, y: area.y } : null;
}
