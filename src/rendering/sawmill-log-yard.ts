import { heightAt } from '../simulation/track-height';
import type { LoadingSite, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { loadingZone, hasLoadingSite } from '../simulation/loading-zones';
import { placeAssembly, point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { logs } from './sawmill-yard';

const STACK_SPACING = 8.5;
const STACK_OFFSET = 5.2;
const PATTERN = [3, 2, 4, 0, 3, 3, 2, 0, 4, 2, 3, 1];

function stackParts(n: Network, track: LoadingSite): Part[] {
  const edge = n.edges[track];
  if (!edge || !hasLoadingSite(n, track)) return [];
  const zone = loadingZone(n, track),
    parts: Part[] = [];
  for (let i = 0, d = zone.low + 6; d <= zone.high - 6; i++) {
    const z = heightAt(edge.geometry, d);
    const rows = PATTERN[i % PATTERN.length],
      p = sample(edge.geometry, d),
      side = zone.side * (STACK_OFFSET + 0.3 * rows + (i % 3) * 0.4);
    d += STACK_SPACING + (i % 4) * 0.6;
    if (!rows) continue;
    parts.push({
      id: `sawmill:log-yard:${parts.length}`,
      origin: point(
        p.x - Math.sin(p.angle) * side,
        p.y + Math.cos(p.angle) * side,
        z,
      ),
      yaw: p.angle + ((i % 5) - 2) * 0.03,
      shapes: logs(rows),
    });
  }
  return parts;
}

export function placedLogYardParts(n: Network, track: LoadingSite) {
  return placeAssembly(
    { id: 'sawmill:log-yard', parts: stackParts(n, track) },
    {},
  );
}
