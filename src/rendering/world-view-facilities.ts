import { boardCraneSite } from './board-crane-placement';
import { quarryPlants } from './quarry-placement';
import type { Network } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { waterCraneSites } from '../simulation/water-cranes';
import { stationPlatform } from './platform-station';

export const hasWaterCrane = (network: Network) =>
  waterCraneSites(network).length > 0;

export const hasCoaling = (network: Network) =>
  coalCraneSites(network).length > 0;

export const hasQuarry = (n: Network) => quarryPlants(n).length > 0;
export const hasPointLoader = (n: Network) =>
  hasQuarry(n) || !!boardCraneSite(n);
export const hasPlatformStrips = (network: Network) =>
  !!network.stations?.some((station) => station.platforms?.length);

export const hasStation = (network: Network) =>
  stationPlatform(network).length > 0;
