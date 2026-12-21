import type { GameState, Network, LoadingSite } from '../shared/types';
import { loadingFacility } from './station-loading';

export function parksForCargo(site: LoadingSite, network: Network | GameState) {
  return !loadingFacility(site, network)?.requiresLocomotive;
}

export function cargoActionTitle(
  kind: 'load' | 'unload',
  site: LoadingSite,
  network: Network,
) {
  if (!parksForCargo(site, network))
    return kind === 'load' ? 'Beladen' : 'Entladen';
  return kind === 'load' ? 'Zum Beladen abstellen' : 'Zum Entladen abstellen';
}
