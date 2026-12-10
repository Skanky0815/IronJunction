import type { Network, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { industryFocusPoint } from '../../rendering/industry-focus';
import { interlockingFocusPoint as buildingFocus } from '../../rendering/interlocking-building-placement';
import {
  blockPostBounds,
  interlockingFocusPoint as blockPostFocus,
} from '../../rendering/block-post-placement';
import type { IndustryId } from '../../shared/types';

export type JumpTarget = { id: string; label: string; key?: string };

export const JUMP_TARGETS: JumpTarget[] = [
  { id: 'station', label: 'Bahnhof', key: '1' },
  { id: 'Fw', label: 'Stellwerk Fw', key: '2' },
  { id: 'Fo', label: 'Stellwerk Fo', key: '3' },
  { id: 'Ai', label: 'Stellwerk Ai', key: '4' },
  { id: 'Bkw', label: 'Blockstelle Bkw', key: '5' },
  { id: 'Bk', label: 'Blockstelle Bk', key: '6' },
  { id: 'saw', label: 'Sägewerk', key: '7' },
  { id: 'mine', label: 'Schotterwerk', key: '8' },
  { id: 'goodsShed', label: 'Güterschuppen', key: '9' },
  { id: 'bw', label: 'Bw' },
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
  return blockPostBounds(box) ? blockPostFocus(box) : buildingFocus(box);
}

export function jumpView(network: Network, id: string) {
  if (id === 'station') {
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
