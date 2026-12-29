import { createGwl } from './bay-gwl';
import { createPost } from './bay-post-drawing';
import {
  localModels,
  isLocalKey,
  type LocalKey,
} from '../shared/bay-local-spec';
import { createLocal } from './bay-local-drawing';
import { Application } from './scene';
import type { MaterialPalette } from './coal-materials';
import { loadCoalMaterials } from './coal-materials';
import { loadPlatformMaterials } from './platform-materials';
import { createAnimatedExpress } from './express-coach-animation';
import { withoutGpu } from './gpu/gpu-routing';
import type { ExpressModel } from './express-coach-spec';

type PortraitVariant = ExpressModel | LocalKey | 'pwpostl' | 'gwl';

const WIDTH = 1152;
const HEIGHT = 280;
let queue: Promise<void> = Promise.resolve();

export function mountExpressPortrait(
  host: HTMLElement,
  variant: PortraitVariant,
  onError: () => void,
  number?: string,
) {
  let disposed = false;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.style.cssText = 'width:100%;height:100%;object-fit:contain';
  host.appendChild(canvas);
  const paint = async () => {
    if (disposed) return;
    const materials = await loadMaterials();
    if (!disposed) await paintPortrait(canvas, variant, materials, number);
  };
  queue = queue.then(paint).catch(() => {
    canvas.remove();
    if (!disposed) onError();
  });
  return () => {
    disposed = true;
    canvas.remove();
  };
}

async function loadMaterials() {
  const [coal, platform] = await Promise.all([
    loadCoalMaterials(),
    loadPlatformMaterials(),
  ]);
  return { ...coal, ...platform };
}

async function paintPortrait(
  canvas: HTMLCanvasElement,
  variant: PortraitVariant,
  materials: MaterialPalette,
  number?: string,
) {
  const app = new Application();
  await app.init({
    width: WIDTH,
    height: HEIGHT,
    backgroundAlpha: 0,
    autoStart: false,
    antialias: true,
    resolution: 1,
  });
  try {
    app.stage.addChild(withoutGpu(() => portrait(variant, materials, number)));
    app.stage.scale.set(55);
    app.stage.position.set(WIDTH / 2, 255);
    app.render();
    canvas.getContext('2d')!.drawImage(app.canvas, 0, 0);
    canvas.dataset.portraitReady = 'true';
  } finally {
    const { device } = app.renderer;
    app.destroy(true, { children: true, context: true });
    device.forceContextLoss();
  }
}

function portrait(
  variant: PortraitVariant,
  materials: MaterialPalette,
  number?: string,
) {
  if (variant === 'gwl') return createGwl(materials, 0, true, false);
  if (variant === 'pwpostl') return createPost(materials, 0, true, false);
  if (isLocalKey(variant))
    return createLocal(
      variant,
      materials,
      0,
      true,
      false,
      number?.replace(localModels[variant].name, '').trim() || undefined,
    );
  return createAnimatedExpress(
    variant,
    materials,
    0,
    true,
    [0, 0],
    'none',
    false,
    number,
  );
}
