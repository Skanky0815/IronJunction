import { distantStructure } from './distant-signal-model';
import { distantMovingParts } from './distant-signal-disc';
import type { Part } from './modular/assembly';

export function distantLayers(angle: number, fixed = distantStructure()) {
  const moving = distantMovingParts(angle);
  const rear = (p: Part) =>
    p.id === 'operating-rods' || p.id.startsWith('distant-lantern');
  return [
    [
      ...fixed.filter(rear),
      ...moving.filter((p) => p.id === 'folding-linkage'),
    ],
    fixed.filter((p) => !rear(p) && p.id !== 'distant-board'),
    moving.filter((p) => p.id.startsWith('distant-glasses')),
    moving.filter((p) => p.id === 'folding-disc'),
    fixed.filter((p) => p.id === 'distant-board'),
  ];
}

export const distantLayerOrdered = (parts: Part[]) =>
  parts.some(
    (p) => p.id === 'folding-disc' || p.id.startsWith('distant-glasses'),
  );
