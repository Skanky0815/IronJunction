import { sceneryEnabled } from './scene-mode';
import { loadPlatformMaterials } from './platform-materials';
import { loadCoalMaterials } from './coal-materials';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { loadVegetationMaterials } from './vegetation-model';
import { loadSceneryArtwork } from './scenery-art';
import { loadVehicleArtwork } from './vehicle-art';
import type { SignalDrawing } from './signals';
import type { SceneLayers, WorldArtwork } from './world-view-types';

export async function createApplication(element: HTMLDivElement) {
  const app = new Application();
  await app.init({
    resizeTo: element,
    background: '#9bac82',
    antialias: true,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true,
    preference: 'webgl',
  });
  return app;
}

const loadedCount = (artwork: object) =>
  String(Object.values(artwork).filter(Boolean).length);

export async function loadWorldArtwork(
  element: HTMLDivElement,
): Promise<WorldArtwork> {
  const [vehicles, scenery, coal, platform] = await Promise.all([
    loadVehicleArtwork(),
    loadSceneryArtwork(),
    loadCoalMaterials(),
    loadPlatformMaterials(),
    sceneryEnabled() ? loadVegetationMaterials() : null,
  ]);
  element.dataset.sceneryArtCount = loadedCount(scenery);
  element.dataset.vehicleArt = vehicles ? 'ready' : 'fallback';
  element.dataset.vegetationModel = sceneryEnabled() ? 'spatial' : 'off';
  return { vehicles, scenery, coal, platform };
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
    woodlandFloor: new Container({
      eventMode: 'none',
      interactiveChildren: false,
    }),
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
    layers.terrain,
    layers.woodlandFloor,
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
