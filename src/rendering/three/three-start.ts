import { timed } from '../build-profile';
import type { Camera } from '../world-view-camera';
import type { WorldContext } from '../world-view-types';
import type { SteamSurface } from '../steam/steam-surface';
import { beginModelCapture, stopModelCapture } from './model-engine';
import { setHaze } from '../gpu/gpu-daylight';

type ThreeWorld = typeof import('./three-world');
let loaded: ThreeWorld | null = null;

const NONE = {
  attach: (camera: Camera) => void camera,
  dispose: () => {},
  steam: null as SteamSurface | null,
};

export async function loadThreeModels() {
  if (loaded) return;
  if (
    __TEST_LEVELS__ &&
    new URLSearchParams(location.search).get('renderer') === 'direct'
  )
    return;
  try {
    loaded = await import('./three-world');
  } catch (error) {
    console.warn('Three.js model rendering unavailable', error);
  }
}

function mount(ctx: WorldContext) {
  if (!loaded) return null;
  try {
    return timed('threeSetup', () => loaded!.mountThreeWorld(ctx));
  } catch (error) {
    console.warn('Three.js model rendering unavailable', error);
    return null;
  }
}

export function startThreeModels(ctx: WorldContext) {
  const world = mount(ctx);
  ctx.element.dataset.engine = world ? 'three' : 'direct';
  ctx.element.dataset.localLights = world?.lights ? 'field' : 'pools';
  setHaze(!!world);
  if (!world) {
    stopModelCapture();
    return NONE;
  }
  const endCapture = beginModelCapture(world.receivers, world.scenery);
  return {
    attach: world.attach,
    steam: world.steam as SteamSurface | null,
    dispose() {
      endCapture();
      world.dispose();
    },
  };
}
