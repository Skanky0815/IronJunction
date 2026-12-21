import type { GameState } from '../shared/types';
import type { CoalCraneSite } from '../simulation/coal-sites';
import { coalCraneConnection } from '../simulation/coal-sites';
import { storeConfig } from '../simulation/industries';
import { stock } from '../simulation/economy-state';
import { HUNT_SECONDS } from '../simulation/coal-service';
import { coalTimeline } from './coal-bunker-state';
import { RAIL_LEVEL } from './track-style';

export function coalCraneFrame(s: GameState, site: CoalCraneSite) {
  const amount = stock(s, site.store, 'Kohle');
  const capacity = storeConfig(site.store, 'Kohle', s)?.capacity ?? 0;
  const fill = capacity > 0 ? Math.max(0, Math.min(1, amount / capacity)) : 0;
  for (const c of s.consists) {
    if (c.service?.kind !== 'coal' || !c.service.coal) continue;
    const target = coalCraneConnection(s, c.vehicleIds[0], site);
    if (!target) continue;
    const elapsed =
      (c.service.coal.duration - c.service.remaining) % HUNT_SECONDS;
    const lifted = { ...target, z: target.z + RAIL_LEVEL };
    return { fill, amount, frame: coalTimeline(elapsed, lifted, 1) };
  }
  return { fill, amount, frame: coalTimeline(null, null, fill) };
}
