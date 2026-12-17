import { siteSide } from './industries';
import type { LoadingSite, Network } from '../shared/types';
import { coalDeliveryZone } from './coal-sites';
import { GOODS_SHED_TRACK } from './world-goods-shed';
import { SAWMILL_TRACK } from './world-sawmill';
import { quarrySite } from './quarry-site';

export const QUARRY_CHUTE_REACH = 7;
export const KLEINWALDE_TIMBER_ZONE_LENGTH = 21;

export function loadingZone(n: Network, site: LoadingSite) {
  return { ...zoneBounds(n, site), side: siteSide(site) };
}

function zoneBounds(n: Network, site: LoadingSite) {
  const length = n.edges[site].geometry.length;
  if (site === 'loading') {
    const high = length - 1;
    return { low: high - KLEINWALDE_TIMBER_ZONE_LENGTH, high };
  }
  if (site === 'kwCoal') return { low: 1, high: 12 };
  if (site === 'kwRamp') return { low: 1, high: 31 };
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
  if (site === 'loading') return 'zwischen den Grenzsteinen am Rundholz';
  if (site === 'kwCoal')
    return 'an der Ladestraße zwischen Holzplatz und Rampe';
  if (site === 'kwRamp') return 'zwischen den Markierungen der Rampenkante';
  if (site === 'goodsShed') return 'am Güterschuppen oder an der Freiladerampe';
  if (site === 'saw') return 'vor Sägehalle und Schuppen, zwischen den Steinen';
  if (site === 'mine') return 'unter der Schütte';
  return 'in den letzten 120 m, 2 m vor Gleisende frei';
}
