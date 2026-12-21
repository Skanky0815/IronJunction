import { trackName } from '../shared/level-interlocking';
import type { Network, ServiceKind } from '../shared/types';
import type { ServiceStep } from '../shared/shunting-types';
import { repairStands } from './level-depot';
import { sandSites } from './sand-service';
import { coalCraneSites } from './coal-sites';
import { waterCraneSites, craneStops } from './water-cranes';
import { slagPitSpans } from './slag-pit';
import { smokeboxSpans } from './service-spans';

type Site = { id: string; edgeId: string; label: string };
function workshops(n: Network, kind: ServiceKind): Site[] {
  if (kind === 'deslag')
    return slagPitSpans(n).map(({ edgeId, label }) => ({
      id: edgeId,
      edgeId,
      label: 'Schlackengrube · ' + label,
    }));
  if (kind === 'smokebox')
    return smokeboxSpans(n).map(({ edgeId, label }) => ({
      id: edgeId,
      edgeId,
      label,
    }));
  if (kind !== 'repair') return [];
  return repairStands(n).map(({ edgeId, stall }) => ({
    id: edgeId,
    edgeId,
    label: 'Lokschuppen · Stand ' + stall,
  }));
}
export function serviceSites(n: Network, kind: ServiceKind): Site[] {
  if (kind === 'water')
    return waterCraneSites(n).flatMap((site) => {
      const stops = craneStops(n, site);
      const where = site.secondEdgeId
        ? stops.map((x) => trackName(n, x.edgeId)).join('/')
        : trackName(n, site.edgeId);
      return stops.map(({ id, edgeId }) => ({
        id,
        edgeId,
        label: site.label ?? 'Wasserkran ' + where,
      }));
    });
  if (kind === 'coal')
    return coalCraneSites(n).map(({ id, edgeId, label }) => ({
      id,
      edgeId,
      label: label ?? 'Bekohlung ' + trackName(n, edgeId),
    }));
  if (kind === 'sand')
    return sandSites(n).map(({ id, edgeId, label }) => ({
      id,
      edgeId,
      label: label ?? 'Sandturm ' + trackName(n, edgeId),
    }));
  return workshops(n, kind);
}
export function serviceStepFor(
  n: Network,
  kind: ServiceKind,
  craneId: string,
): ServiceStep | null {
  const site = serviceSites(n, kind).find((x) => x.id === craneId);
  return site ? { kind, craneId, label: site.label } : null;
}
