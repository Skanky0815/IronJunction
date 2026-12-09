import type { LoadingSite } from '../shared/types';
import { loadingFacility } from './station-loading';

export function parksForCargo(site: LoadingSite) {
  return !loadingFacility(site)?.requiresLocomotive;
}

export function cargoActionTitle(kind: 'load' | 'unload', site: LoadingSite) {
  if (!parksForCargo(site)) return kind === 'load' ? 'Beladen' : 'Entladen';
  return kind === 'load' ? 'Zum Beladen abstellen' : 'Zum Entladen abstellen';
}
