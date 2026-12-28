import { stationLevels } from '../../levels/catalog';
import { NEIGHBOURS, type Connection } from '../../levels/network/rail-network';
import type { Line, PlannedLine, Portal } from './model';

const levelIds = new Set<string>(stationLevels.map((l) => l.id));

export function hasLevel(station: string) {
  return levelIds.has(station);
}

function carriesFreight({ services }: Connection) {
  return (
    !services || services.includes('goods') || services.includes('freight')
  );
}

function portalsOfLevel(level: (typeof stationLevels)[number]): Portal[] {
  const { connections } = level.links;
  return [...new Set(connections.map((c) => c.neighbour))].map((neighbour) => ({
    id: `${level.id}:${neighbour}`,
    station: level.id,
    name: `Richtung ${NEIGHBOURS[neighbour].name}`,
    freight: connections.some(
      (c) => c.neighbour === neighbour && carriesFreight(c),
    ),
  }));
}

export const PORTALS: readonly Portal[] = stationLevels.flatMap(portalsOfLevel);

function ownPortals({ a, b }: Line) {
  return PORTALS.filter((p) => p.id === `${a}:${b}` || p.id === `${b}:${a}`);
}

export function portalsComplete(a: string, b: string, portals: Portal[]) {
  return [a, b].every(
    (end) =>
      portals.filter((p) => p.station === end).length ===
      (hasLevel(end) ? 1 : 0),
  );
}

export class PortalUse {
  readonly lines = new Map<string, string>();
  occupy(line: Line, wanted?: PlannedLine['portals']) {
    const portals = wanted
      ? PORTALS.filter((p) => wanted.includes(p.id))
      : ownPortals(line);
    const free = portals.every((p) => !this.lines.has(p.id));
    if (!free || !portalsComplete(line.a, line.b, portals)) return null;
    for (const p of portals) this.lines.set(p.id, line.id);
    return portals;
  }
  blocked(line: Line) {
    return ownPortals(line).some((p) => this.lines.has(p.id));
  }
}
