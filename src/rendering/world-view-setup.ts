import { RendererStartError } from './world-render-error';
import { sceneryEnabled } from './scene-mode';
import { loadPlatformMaterials } from './platform-materials';
import { loadCoalMaterials } from './coal-materials';
import { loadTerrainMaterials } from './terrain/terrain-materials';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { loadVegetationMaterials } from './vegetation-model';
import { loadGroundTiles } from './ground-tiles';
import type { SignalDrawing } from './signals';
import type { SceneLayers, WorldArtwork } from './world-view-types';

export async function createApplication(element: HTMLDivElement) {
  const app = new Application();
  try {
    await app.init({
      resizeTo: element,
      background: '#9bac82',
      antialias: true,
      resolution: Math.min(devicePixelRatio, 2),
      autoDensity: true,
      preference: 'webgl',
    });
  } catch (error) {
    throw new RendererStartError('WebGL renderer initialization failed', {
      cause: error,
    });
  }
  return app;
}

export async function loadWorldArtwork(
  element: HTMLDivElement,
): Promise<WorldArtwork> {
  const [coal, platform] = await Promise.all([
    loadCoalMaterials(),
    loadPlatformMaterials(),
    loadGroundTiles(),
    sceneryEnabled() ? loadVegetationMaterials() : null,
    loadTerrainMaterials(),
  ]);
  element.dataset.vegetationModel = sceneryEnabled() ? 'spatial' : 'off';
  return { coal, platform };
}

function newSceneLayers(): SceneLayers {
  return {
    world: new Container(),
    terrain: new Graphics(),
    scenery: new Container(),
    woodland: new Container({
      isRenderGroup: true,
      eventMode: 'none',
      interactiveChildren: false,
    }),
    ground: new Container({
      eventMode: 'none',
      interactiveChildren: false,
    }),
    zones: new Graphics({ eventMode: 'none' }),
    trackAreas: new Graphics({ eventMode: 'none' }),
    rails: new Graphics(),
    trackRods: new Container({ eventMode: 'none' }),
    trackTongues: new Container({ eventMode: 'none' }),
    wires: new Graphics(),
    wireHighlights: new Graphics(),
    dynamic: new Container(),
    labels: new Container(),
    signalLayer: new Container({ sortableChildren: true }),
    signalDrawing: new Map() as SignalDrawing,
  };
}

export function createSceneLayers(app: Application): SceneLayers {
  const layers = newSceneLayers();
  layers.world.addChild(
    layers.ground,
    layers.terrain,
    layers.zones,
    layers.trackAreas,
    layers.woodland,
    layers.wires,
    layers.wireHighlights,
    layers.scenery,
    layers.trackRods,
    layers.rails,
    layers.trackTongues,
    layers.labels,
    layers.dynamic,
    layers.signalLayer,
  );
  app.stage.addChild(layers.world);
  return layers;
}

export function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export type LabelStyle = {
  size?: number;
  color?: string;
  bold?: boolean;
};

export function addLabel(
  layer: Container,
  text: string,
  x: number,
  y: number,
  { size = 11, color = '#344c3b', bold = false }: LabelStyle = {},
) {
  const t = new Text({
    text,
    style: new TextStyle({
      fontFamily: 'Arial, sans-serif',
      fontSize: size,
      fill: color,
      fontWeight: bold ? '600' : '400',
      letterSpacing: bold ? 1.5 : 0.3,
    }),
  });
  t.position.set(x, y);
  layer.addChild(t);
}
