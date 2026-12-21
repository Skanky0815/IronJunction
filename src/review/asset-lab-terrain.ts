import type { Container } from '../rendering/scene';
import { createTerrainMesh } from '../rendering/terrain/terrain-mesh';
import { terrainTextures } from '../rendering/terrain/terrain-materials';
import { createRiver } from '../rendering/terrain/river-mesh';
import { riverSamples } from '../rendering/terrain/river-layout';
import { rasterizeTerrain } from '../rendering/terrain/terrain-weights';
import type { TerrainLayout } from '../rendering/terrain/terrain-weights';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const terrainSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'gelaende';

const p = (x: number, y: number) => ({ x, y });
const PILOT: TerrainLayout = {
  bounds: { left: -40, top: -28, right: 40, bottom: 28 },
  metersPerPixel: 0.5,
  blur: 3,
  areas: [
    { kind: 'field', outline: [p(-38, 4), p(-8, 1), p(-5, 26), p(-39, 27)] },
    { kind: 'track', outline: [p(-7, -19), p(11, -19), p(11, -6), p(-7, -6)] },
    { kind: 'forest', outline: [p(18, -27), p(39, -27), p(39, 2), p(24, -4)] },
  ],
  spots: [
    { kind: 'forest', x: 17, y: -14, radius: 5 },
    { kind: 'forest', x: 27, y: 4, radius: 6 },
    { kind: 'forest', x: 13, y: -24, radius: 4 },
  ],
  paths: [
    {
      kind: 'track',
      width: 3.5,
      points: [p(-40, -2), p(-20, -3), p(0, 0), p(14, 6), p(40, 10)],
    },
    { kind: 'track', width: 3, points: [p(2, -1), p(2, -7)] },
  ],
};

export function terrainCatalogue(): Record<string, Definition> {
  return {
    'terrain-pilot': {
      label: 'Gelände · Probefläche Wiese/Acker/Weg/Sand/Wald',
      prefix: 'G',
      category: 'scenery',
      object: { type: 'ground', variant: 'terrain:pilot' },
    },
    'terrain-river': {
      label: 'Gelände · Flussabschnitt mit Ufer und Wasser',
      prefix: 'G',
      category: 'scenery',
      object: { type: 'ground', variant: 'terrain:river' },
    },
  };
}

const RIVER_PATCH: TerrainLayout = {
  ...PILOT,
  areas: [],
  spots: [],
  paths: [],
};
import { lowlandProfile } from '../levels/terrain';
const river = {
  ...lowlandProfile,
  curves: [[-40, 6, -14, -18, 12, 26, 40, -4]],
};

export function drawTerrainObject(layer: Container, variant: string) {
  const textures = terrainTextures();
  if (variant !== 'terrain:river') {
    layer.addChild(createTerrainMesh(rasterizeTerrain(PILOT), textures));
    return;
  }
  layer.addChild(
    createTerrainMesh(rasterizeTerrain(RIVER_PATCH), textures),
    createRiver(textures, riverSamples(river), river),
  );
}

export function terrainDefaults(): LabAsset[] {
  return [
    { id: 'G01', kind: 'terrain-pilot', x: 0, y: 0, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 2, y: -12, angle: 0 },
    { id: 'G02', kind: 'terrain-river', x: 0, y: 64, angle: 0 },
  ];
}
