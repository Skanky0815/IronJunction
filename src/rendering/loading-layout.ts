import type { LoadingRamp, LoadingSection } from '../levels/loading';
import type { Network } from '../shared/types';
import { loadingLevel } from '../simulation/loading-siding';
import { RAIL_LEVEL } from './track-style';

export function loadingLayout(network: Network) {
  const plan = loadingLevel(network)?.loading ?? {};
  return Object.entries(plan).flatMap(([site, section]) =>
    section && network.edges[site] ? [{ site, section }] : [],
  );
}

export function markerStyle(section: LoadingSection) {
  return section.marker ?? (section.ramp ? 'edge' : 'ends');
}

export function rampHeight(ramp: LoadingRamp) {
  return ramp.floor + (ramp.base === 'rail' ? RAIL_LEVEL : 0);
}
