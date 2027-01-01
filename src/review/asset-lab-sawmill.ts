import { goodsSetup, goodsDefaults } from './asset-lab-goods';
import { SAWMILL_VARIANTS } from '../rendering/sawmill-model';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const sawmillSetup = () =>
  typeof location !== 'undefined' &&
  (goodsSetup() !== null ||
    new URLSearchParams(location.search).get('setup') === 'sawmill');
export const sawmillKey = () =>
  `ironjunction.assetLab.${goodsSetup() ?? 'sawmill'}.v1`;
export function sawmillZoom() {
  const host = document.querySelector('#viewport')!;
  if (goodsSetup())
    return Math.min(
      34,
      (host.clientWidth - 40) / 50,
      (host.clientHeight - 60) / 30,
    );
  return Math.min(
    20,
    Math.max(
      5,
      Math.min((host.clientWidth - 40) / 102, (host.clientHeight - 70) / 36),
    ),
  );
}
export function sawmillCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(SAWMILL_VARIANTS).map(([variant, label]) => [
      `sawmill:${variant}`,
      {
        label: `Sägewerk · ${label}`,
        prefix: 'SA',
        category: 'scenery',
        object: { type: 'sawmill', variant },
      },
    ]),
  );
}
export function sawmillDefaults(): LabAsset[] {
  const key = goodsSetup();
  if (key) return goodsDefaults(key);
  return [
    { id: 'SA01', kind: 'sawmill:complete', x: -5, y: -12, angle: 0 },
    { id: 'W01', kind: 'sawmill', x: -5, y: 10, angle: 0 },
    { id: 'SW01', kind: 'signal-box:standard', x: 41, y: -8, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 41, y: 9, angle: 0 },
    { id: 'T01', kind: 't3', x: -5, y: 0, angle: 0 },
  ];
}
