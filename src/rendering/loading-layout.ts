import { loadingZone } from '../simulation/loading-zones';
import type { LoadingRamp, LoadingSection } from '../levels/loading';
import type { Network } from '../shared/types';
import { loadingLevel } from '../simulation/loading-siding';
import { RAIL_LEVEL } from './track-style';

export function loadingLayout(network: Network) {
  const plan = loadingLevel(network)?.loading ?? {};
  return Object.entries(plan).flatMap(([site, section]) => {
    if (!section || !network.edges[site]) return [];
    const zones = [
      { site, id: site, section, zone: loadingZone(network, site) },
    ];
    if (section.boardCrane)
      zones.push({
        site,
        id: site + ':boards',
        section: {
          ...section,
          plate: section.boardCrane.plate,
          marker: 'ends',
        },
        zone: loadingZone(network, site, 'Schnittholz'),
      });
    return zones;
  });
}

export function markerStyle(section: LoadingSection) {
  return section.marker ?? (section.ramp ? 'edge' : 'ends');
}

export function rampHeight(ramp: LoadingRamp) {
  return ramp.floor + (ramp.base === 'rail' ? RAIL_LEVEL : 0);
}
