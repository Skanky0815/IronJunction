import type { Network } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { waterCraneSites } from '../simulation/water-cranes';
import { PLATFORM_TRACK } from '../simulation/world-platform-loop';

export const hasWaterCrane = (network: Network) =>
  waterCraneSites(network).some((site) => site.id === 'depot');

export const hasCoaling = (network: Network) =>
  coalCraneSites(network).length > 0;

export const hasQuarry = (network: Network) => !!network.edges.mine;

export const hasStation = (network: Network) =>
  !!network.edges[PLATFORM_TRACK] && !!network.edges.g1;
