import { SWITCH_MARGIN } from './trackwork-primitives';
import { HARBOUR_SITES, harbourNetwork } from './westhafen-industries';
import type { TrackOccupancy } from './track';
import { loadingSiding, siteSide } from './industries';
import type { LoadingSite, Network } from '../shared/types';
import { coalDeliveryZone } from './coal-sites';
import { GOODS_SHED_TRACK } from './world-goods-shed';
import { SAWMILL_TRACK } from './world-sawmill';
import { quarrySite } from './quarry-site';

export const QUARRY_CHUTE_REACH = 7;
export const KLEINWALDE_TIMBER_ZONE_LENGTH = 21;

export function hasLoadingSite(n: Network, site: LoadingSite) {
  return (
    !!n.edges[site] &&
    (!HARBOUR_SITES.some((id) => id === loadingSiding(site)) ||
      harbourNetwork(n))
  );
}

export function loadingZone(n: Network, site: LoadingSite) {
  return { ...zoneBounds(n, site), side: siteSide(site) };
}

export function loadingSections(site: LoadingSite): LoadingSite[] {
  if (site === 'coal') return ['coal', 'coal2'];
  if (site === 'k1') return ['k1', 'k1a'];
  if (site === 'k2') return ['k2', 'k3'];
  return site === 'f1' ? ['f1', 'f1a'] : [site];
}

export function occupiedSection(
  n: Network,
  site: LoadingSite,
  parts: TrackOccupancy[],
) {
  const id = loadingSections(site).find((edge) => edge === parts[0]?.edgeId);
  if (!id || !hasLoadingSite(n, id)) return null;
  const zone = loadingZone(n, id);
  return parts.every(
    (p) => p.edgeId === id && p.low >= zone.low && p.high <= zone.high,
  )
    ? zone
    : null;
}

function splitBounds(n: Network, site: 'k1' | 'k1a' | 'f1' | 'f1a') {
  const siding = loadingSiding(site);
  const south = n.edges[siding];
  const sw = n.switches.find((x) => x.nodeId === south.from)!;
  const turnout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const length = n.edges[site].geometry.length;
  if (site === siding)
    return { low: Math.max(12, turnout.clearance[site]), high: length - 6 };
  const start = length + south.geometry.length - (siding === 'k1' ? 366 : 346);
  return { low: Math.max(12, start), high: length - turnout.clearance[site] };
}

function warehouseBounds(n: Network, site: 'f2' | 'l1') {
  const edge = n.edges[site];
  const lead = n.edges[site === 'f2' ? 'hlb4' : 'hlb5'];
  const sw = n.switches.find((x) => x.nodeId === lead.from)!;
  const turnout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const clear = turnout.fouling + SWITCH_MARGIN - lead.geometry.length;
  const length = edge.geometry.length;
  return { low: Math.max(0, clear, length - 346), high: length - 6 };
}

function harbourBounds(n: Network, site: LoadingSite) {
  const length = n.edges[site].geometry.length;
  if (site === 'f1' || site === 'f1a' || site === 'k1' || site === 'k1a')
    return splitBounds(n, site);
  if (site === 'g4') {
    const x = n.nodes[n.edges.g4.from].point.x;
    return { low: Math.max(10, 170 - x), high: Math.min(length - 10, 510 - x) };
  }
  if (site === 'k2' || site === 'k3')
    return { low: length - 108, high: length - 6 };
  if (site === 'f2' || site === 'l1') return warehouseBounds(n, site);
  return null;
}
function zoneBounds(n: Network, site: LoadingSite) {
  const length = n.edges[site].geometry.length;
  const harbour = harbourBounds(n, site);
  if (harbour) return harbour;
  if (site === 'loading') {
    const high = length - 1;
    return { low: high - KLEINWALDE_TIMBER_ZONE_LENGTH, high };
  }
  if (site === 'kwCoal') return { low: 1, high: 12 };
  if (site === 'kwRamp') return { low: 1, high: 31 };
  if ((site === 'coal2' || site === 'coal') && n.edges.coal2)
    return { low: length - 42, high: length - 3 };
  if (site === 'coal') return coalDeliveryZone(n);
  if (site === 'saw')
    return {
      low: length - SAWMILL_TRACK.zone.to,
      high: length - SAWMILL_TRACK.zone.from,
    };
  if (site === 'mine') {
    const chute = quarrySite(n).distance;
    return {
      low: chute - QUARRY_CHUTE_REACH,
      high: chute + QUARRY_CHUTE_REACH,
    };
  }
  if (site === 'goodsShed')
    return {
      low: length - GOODS_SHED_TRACK.zone.to,
      high: length - GOODS_SHED_TRACK.zone.from,
    };
  return { low: length - 120, high: length - 2 };
}

export function loadingZoneHint(site: LoadingSite) {
  if (loadingSiding(site) === 'k2')
    return 'auf K2 oder K3 zwischen den Markierungen der Verladebrücken';
  if (['k1', 'f1'].includes(loadingSiding(site)))
    return 'vollständig in einem der beiden Abschnitte vor oder hinter der Weiche';
  if (HARBOUR_SITES.some((id) => id === site))
    return 'zwischen den beiden Grenzsteinen';
  if (site === 'loading') return 'zwischen den Grenzsteinen am Rundholz';
  if (site === 'kwCoal')
    return 'an der Ladestraße zwischen Holzplatz und Rampe';
  if (site === 'kwRamp') return 'zwischen den Markierungen der Rampenkante';
  if (site === 'goodsShed') return 'am Güterschuppen oder an der Freiladerampe';
  if (site === 'saw') return 'vor Sägehalle und Schuppen, zwischen den Steinen';
  if (site === 'mine') return 'unter der Schütte';
  return 'in den letzten 120 m, 2 m vor Gleisende frei';
}
