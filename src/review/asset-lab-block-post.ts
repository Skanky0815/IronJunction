import { BLOCK_POST_VARIANTS } from '../rendering/block-post-model';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const blockPostSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'block-post';

export const blockPostZoom = () =>
  Math.min(
    24,
    Math.max(10, (document.querySelector('#viewport')!.clientWidth - 35) / 39),
  );

export function blockPostCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(BLOCK_POST_VARIANTS).map(([variant, label]) => [
      `block-post:${variant}`,
      {
        label: `Blockstelle · ${label}`,
        prefix: 'BP',
        category: 'scenery',
        object: { type: 'blockPost', variant },
      },
    ]),
  );
}

export function blockPostDefaults(): LabAsset[] {
  return blockPostRows();
}

const blockAsset = (
  id: string,
  variant: string,
  x: number,
  y: number,
  angle = Math.PI / 9,
): LabAsset => ({ id, kind: `block-post:${variant}`, x, y, angle });

function blockPostRows(): LabAsset[] {
  return [
    blockAsset('BP01', 'complete', -12, -6),
    blockAsset('BP02', 'steep', 0, -6),
    blockAsset('BP03', 'complete', 12, -6, (Math.PI * 10) / 9),
    blockAsset('BP04', 'steep', -12, 8, (Math.PI * 10) / 9),
    { id: 'S01', kind: 'interlocking', x: 0, y: 8, angle: 0 },
    blockAsset('BP05', 'shell', 12, 8),
    { id: 'T01', kind: 't3', x: 0, y: 0, angle: 0 },
  ];
}
