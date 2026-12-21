import { Container, Text } from '../rendering/scene';
import type { LabAsset } from './asset-lab-state';
export const bannerSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'banner';
export function bannerAssets(): LabAsset[] {
  return [
    { id: 'B01', kind: 'coal', x: -5, y: -4.2, angle: 0 },
    { id: 'K01', kind: 'crane', x: -19, y: -3.8, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 15, y: -7, angle: 0 },
    { id: 'T01', kind: 't3', x: -6, y: 0, angle: 0 },
    { id: 'G01', kind: 'g10', x: 3, y: 0, angle: 0 },
    { id: 'O01', kind: 'coal-wagon', x: 12, y: 0, angle: 0 },
    { id: 'A01', kind: 'tree:oak-model', x: -24, y: 5, angle: 0 },
    { id: 'A02', kind: 'tree:beech-model', x: 24, y: 5, angle: 0 },
    { id: 'A03', kind: 'tree:spruce-model', x: 23, y: -9, angle: 0 },
  ];
}
export function drawBannerTitle(layer: Container) {
  const title = new Text({
    text: 'IRON JUNCTION',
    style: {
      fontFamily: 'Georgia, serif',
      fontSize: 48,
      fill: 0x263e2d,
      fontWeight: '600',
      letterSpacing: 3,
    },
  });
  title.scale.set(0.026);
  title.position.set(-23, -13);
  layer.addChild(title);
  const subtitle = new Text({
    text: 'Eisenbahnbetrieb in Deutschland um 1920',
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fill: 0x344c3b,
      letterSpacing: 1,
    },
  });
  subtitle.scale.set(0.02);
  subtitle.position.set(-23, 9);
  layer.addChild(subtitle);
}
