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

export function mountExpressPortrait(
  host: HTMLElement,
  variant: ExpressModel | LocalKey | 'pwpostl' | 'gwl',
  onError: () => void,
  number?: string,
) {
  const canvas = document.createElement('canvas'),
    app = new Application();
  canvas.style.cssText = 'width:100%;height:100%;object-fit:contain';
  host.appendChild(canvas);
  const life = lifetime(app, canvas);
  void prepare(app, canvas)
    .then((materials) => {
      life.ready();
      if (life.disposed()) return life.release();
      draw(app, canvas, variant, materials, number);
    })
    .catch(() => {
      life.release();
      if (!life.disposed()) onError();
    });
  return life.close;
}
function lifetime(app: Application, canvas: HTMLCanvasElement) {
  let disposed = false,
    initialized = false;
  const release = () => {
    canvas.remove();
    if (initialized) {
      app.destroy({ removeView: true }, { children: true, context: true });
      initialized = false;
    }
  };
  return {
    ready: () => {
      initialized = true;
    },
    disposed: () => disposed,
    release,
    close: () => {
      disposed = true;
      release();
    },
  };
}
function draw(
  app: Application,
  canvas: HTMLCanvasElement,
  variant: ExpressModel | LocalKey | 'pwpostl' | 'gwl',
  materials: MaterialPalette,
  number?: string,
) {
  app.stage.addChild(withoutGpu(() => portrait(variant, materials, number)));
  app.stage.scale.set(55);
  app.stage.position.set(576, 255);
  app.render();
  canvas.dataset.portraitReady = 'true';
}

async function prepare(app: Application, canvas: HTMLCanvasElement) {
  await app.init({
    canvas,
    width: 1152,
    height: 280,
    backgroundAlpha: 0,
    autoStart: false,
    antialias: true,
    resolution: 1,
  });
  const [coal, platform] = await Promise.all([
    loadCoalMaterials(),
    loadPlatformMaterials(),
  ]);
  return { ...coal, ...platform };
}

function portrait(
  variant: ExpressModel | LocalKey | 'pwpostl' | 'gwl',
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
