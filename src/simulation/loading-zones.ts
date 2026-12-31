import { loadingSection, loadingSections } from './loading-siding';
import type { LoadingSection } from '../levels/loading';
import { SWITCH_MARGIN } from './trackwork-primitives';
import type { TrackOccupancy } from './track';
import { siteSide } from './industries';
import type { Commodity, LoadingSite, Network } from '../shared/types';
import { coalDeliveryZone } from './coal-sites';
export {
  QUARRY_CHUTE_REACH,
  KLEINWALDE_TIMBER_ZONE_LENGTH,
} from '../levels/loading';
export function hasLoadingSite(n: Network, site: LoadingSite) {
  return !!n.edges[site] && !!loadingSection(site, n);
}
export function loadingZone(
  n: Network,
  site: LoadingSite,
  commodity?: Commodity,
) {
  const section = loadingSection(site, n);
  if (!section || !n.edges[site]) throw Error('Unbekannte Ladezone: ' + site);
  const crane = commodity === 'Schnittholz' ? section.boardCrane : undefined;
  const { low, high } = zoneBounds(
    n,
    site,
    crane ? { ...section, bounds: { kind: 'chute', ...crane } } : section,
  );
  return {
    low: Math.max(0, low),
    high: Math.min(n.edges[site].geometry.length, high),
    side: siteSide(site, n),
  };
}

export { loadingSections };
export function occupiedSection(
  n: Network,
  site: LoadingSite,
  parts: TrackOccupancy[],
  commodity?: Commodity,
) {
  const id = parts[0]?.edgeId as LoadingSite | undefined;
  if (id !== site && (!id || loadingSection(id, n)?.main !== site)) return null;
  if (!id || !hasLoadingSite(n, id)) return null;
  const zone = loadingZone(n, id, commodity);
  return parts.every(
    (p) => p.edgeId === id && p.low >= zone.low && p.high <= zone.high,
  )
    ? zone
    : null;
}

type Bounds = LoadingSection['bounds'];
function splitBounds(
  n: Network,
  site: LoadingSite,
  siding: LoadingSite,
  b: Extract<Bounds, { kind: 'split' }>,
) {
  const south = n.edges[siding];
  const sw = n.switches.find((x) => x.nodeId === south.from)!;
  const turnout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const length = n.edges[site].geometry.length;
  if (site === siding)
    return {
      low: Math.max(b.minimum, turnout.clearance[site]),
      high: length - b.end,
    };
  const start = length + south.geometry.length - b.span;
  return {
    low: Math.max(b.minimum, start),
    high: length - turnout.clearance[site],
  };
}

function warehouseBounds(
  n: Network,
  site: LoadingSite,
  b: Extract<Bounds, { kind: 'warehouse' }>,
) {
  const edge = n.edges[site];
  const lead = n.edges[b.lead];
  const sw = n.switches.find((x) => x.nodeId === lead.from)!;
  const turnout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const clear = turnout.fouling + SWITCH_MARGIN - lead.geometry.length;
  const length = edge.geometry.length;
  return { low: Math.max(0, clear, length - b.span), high: length - b.end };
}

function zoneBounds(n: Network, site: LoadingSite, section: LoadingSection) {
  const b = section.bounds,
    edge = n.edges[site],
    length = edge.geometry.length;
  switch (b.kind) {
    case 'start':
      return { low: b.from, high: b.to };
    case 'end':
      return { low: length - b.to, high: length - b.from };
    case 'split':
      return splitBounds(n, site, section.main ?? site, b);
    case 'warehouse':
      return warehouseBounds(n, site, b);
    case 'axis': {
      const x = n.nodes[edge.from].point.x;
      return {
        low: Math.max(b.margin, b.from - x),
        high: Math.min(length - b.margin, b.to - x),
      };
    }
    case 'chute':
      return {
        low: length - b.offset - b.reach,
        high: length - b.offset + b.reach,
      };
    case 'crane':
      return coalDeliveryZone(n, site);
  }
}
export function loadingZoneHint(
  site: LoadingSite,
  n: Network,
  commodity?: Commodity,
) {
  if (commodity === 'Schnittholz' && loadingSection(site, n)?.boardCrane)
    return 'am Holzkran auf der Zufahrtsseite';
  return loadingSection(site, n)?.hint ?? '';
}
