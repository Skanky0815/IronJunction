import { siteIndustry } from './industries';
import type { LoadingSite, Network } from '../shared/types';
import { coalDeliveryZone } from './coal-sites';
import { GOODS_SHED_TRACK } from './world-goods-shed';

export function loadingZone(n: Network, site: LoadingSite) {
  return { ...zoneBounds(n, site), side: siteIndustry(site)?.loadingSide ?? 0 };
}

function zoneBounds(n: Network, site: LoadingSite) {
  const length = n.edges[site].geometry.length;
  if (site === 'coal') return coalDeliveryZone(n);
  if (site === 'goodsShed')
    return {
      low: length - GOODS_SHED_TRACK.zone.to,
      high: length - GOODS_SHED_TRACK.zone.from,
    };
  return { low: length - 120, high: length - 2 };
}

export function loadingZoneHint(site: LoadingSite) {
  return site === 'goodsShed'
    ? 'am Güterschuppen oder an der Freiladerampe'
    : 'in den letzten 120 m, 2 m vor Gleisende frei';
}
