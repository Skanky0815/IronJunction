import type { Town } from '../levels/scenery';
import { townSite } from './town-house-placement';

export type UrbanBlock = Town['blocks'][number];
export const urbanBlockSites = (blocks: Town['blocks']) =>
  blocks.flatMap(blockSites);
function blockSites(b: UrbanBlock) {
  const { left, top, seed } = b,
    bottom = top + b.height;
  return [
    ...blockCorners(b),
    ...Array.from({ length: b.across }, (_, i) => [
      townSite(left + 17.4 + i * 11.6, top + 4.2, Math.PI, 'row', seed + i + 2),
      townSite(
        left + 14.2 + i * 11.6,
        bottom - 4.2,
        0,
        'row',
        seed + i + 8,
        b.shops?.front?.[i],
      ),
    ]).flat(),
    ...blockSides(b),
  ];
}
function blockCorners(b: UrbanBlock) {
  const right = b.left + b.width,
    bottom = b.top + b.height;
  return [
    townSite(b.left + 5.8, b.top + 4.2, Math.PI, 'corner', b.seed + 1),
    townSite(right - 4.2, b.top + 5.8, -Math.PI / 2, 'corner', b.seed + 3),
    townSite(
      right - 5.8,
      bottom - 4.2,
      0,
      'corner',
      b.seed + 7,
      b.shops?.right,
    ),
    townSite(
      b.left + 4.2,
      bottom - 5.8,
      Math.PI / 2,
      'corner',
      b.seed + 9,
      b.shops?.left,
    ),
  ];
}
export const urbanLamps = ({ blocks, lamps }: Town) =>
  blocks.flatMap((b) => b.lamps ?? []).concat(lamps);

function blockSides(b: UrbanBlock) {
  const { left, top, seed } = b,
    right = left + b.width;
  return Array.from({ length: b.along }, (_, i) => [
    townSite(
      left + 4.2,
      top + 14.2 + i * 11.6,
      Math.PI / 2,
      'row',
      seed + i + 14,
    ),
    townSite(
      right - 4.2,
      top + 17.4 + i * 11.6,
      -Math.PI / 2,
      'row',
      seed + i + 18,
    ),
  ]).flat();
}
