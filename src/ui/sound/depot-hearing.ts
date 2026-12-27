import type { Consist, GameState, Point } from '../../shared/types';
import { COAL_POUR, HUNT_SECONDS } from '../../simulation/coal-service';
import {
  coalCraneConnection,
  coalCraneSites,
} from '../../simulation/coal-sites';
import { SERVICE_DURATION, WATER_CRANE_TIMING } from '../../simulation/service';
import { connectedWaterCrane } from '../../simulation/water-cranes';

export type Pour = {
  key: string;
  name: 'water' | 'coal';
  at: Point;
  index: number;
  offset: number;
};

function water(s: GameState, id: string, remaining: number): Pour | undefined {
  const offset = SERVICE_DURATION.water - remaining - WATER_CRANE_TIMING.swing;
  if (offset < 0 || remaining <= WATER_CRANE_TIMING.return) return;
  const connection = connectedWaterCrane(s, id);
  if (!connection) return;
  const { site, target } = connection;
  const at = { x: site.ground.x + target.x, y: site.ground.y + target.y };
  return { key: 'water:' + id, name: 'water', at, index: 0, offset };
}

function coal(s: GameState, id: string, elapsed: number): Pour | undefined {
  const phase = elapsed % HUNT_SECONDS;
  if (phase < COAL_POUR.start || phase >= COAL_POUR.end) return;
  const cycle = Math.floor(elapsed / HUNT_SECONDS);
  for (const site of coalCraneSites(s.network)) {
    const target = coalCraneConnection(s, id, site);
    if (!target) continue;
    const cos = Math.cos(site.restAngle),
      sin = Math.sin(site.restAngle);
    const at = {
      x: site.ground.x + target.x * cos - target.y * sin,
      y: site.ground.y + target.x * sin + target.y * cos,
    };
    return {
      key: 'coal:' + id + ':' + cycle,
      name: 'coal',
      at,
      index: cycle % 2,
      offset: phase - COAL_POUR.start,
    };
  }
}

export function depotPour(s: GameState, c: Consist) {
  const {
    service,
    vehicleIds: [id],
  } = c;
  if (c.offstage || c.speed || !service) return;
  if (service.kind === 'water') return water(s, id, service.remaining);
  if (service.kind === 'coal' && service.coal)
    return coal(s, id, service.coal.duration - service.remaining);
}
