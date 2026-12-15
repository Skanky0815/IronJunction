import type { Network, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { industryFocusPoint } from '../../rendering/industry-focus';
import { interlockingBuildingPlacement } from '../../rendering/interlocking-building-placement';
import type { IndustryId } from '../../shared/types';

export type JumpTarget = { id: string; label: string; key?: string };

export const JUMP_TARGETS: JumpTarget[] = [
  { id: 'station', label: 'Bahnhof', key: '1' },
  { id: 'Fw', label: 'Stellwerk Fw', key: '2' },
  { id: 'Fo', label: 'Stellwerk Fo', key: '3' },
  { id: 'bw', label: 'Bw', key: '4' },
  { id: 'Bkw', label: 'Blockstelle Bkw', key: '5' },
  { id: 'Bk', label: 'Blockstelle Bk', key: '6' },
  { id: 'saw', label: 'Sägewerk', key: '7' },
  { id: 'mine', label: 'Schotterwerk', key: '8' },
  { id: 'goodsShed', label: 'Güterschuppen', key: '9' },
];

const STATION_SCALE = 2.5;
const PLACE_SCALE = 6;

function stationPoint(network: Network): Point | null {
  const ids = network.stations?.[0]?.trackIds ?? [];
  const ends = ids
    .filter((id) => network.edges[id])
    .flatMap((id) => {
      const g = network.edges[id].geometry;
      return [sample(g, 0), sample(g, g.length)];
    });
  if (!ends.length) return null;
  const xs = ends.map((p) => p.x),
    ys = ends.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
}

function boxPoint(network: Network, id: string): Point | null {
  const box = network.interlockings.find((b) => b.id === id);
  if (!box) return null;
  const placed = interlockingBuildingPlacement(box);
  return placed ? { x: placed.x, y: placed.y } : box.point;
}

export function jumpView(network: Network, id: string) {
  if (id === 'cutting' && network.edges.line)
    return { point: sample(network.edges.line.geometry, 520), scale: 5 };
  if (id === 'Va') {
    const pos = network.signals.find((s) => s.id === id)?.position;
    return (
      pos && {
        point: sample(network.edges[pos.edgeId].geometry, pos.distance),
        scale: PLACE_SCALE,
      }
    );
  }
  if (id === 'station') {
    if (network.stations?.[0]?.id === 'kw')
      return { point: { x: 270, y: 3 }, scale: 5 };
    const point = stationPoint(network);
    return point && { point, scale: STATION_SCALE };
  }
  const point =
    boxPoint(network, id) ?? industryFocusPoint(network, id as IndustryId);
  return point && { point, scale: PLACE_SCALE };
}

export function modalOpen() {
  return (
    typeof document !== 'undefined' &&
    !!document.querySelector('[aria-modal="true"]')
  );
}
