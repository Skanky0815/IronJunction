import { withoutGpu } from '../gpu/gpu-routing';
import { Container, Rectangle } from '../scene';
import type { Renderer, Texture } from '../scene';
import type { MaterialPalette } from '../coal-materials';
import { createSleeper } from './sleeper-drawing';
import { SLEEPER } from './sleeper-model';

export const SLEEPER_BAND_PERIOD = SLEEPER.spacing * 3;
export const SLEEPER_BAND_WIDTH = 4;
export const sleeperBandSlot = (angle: number) =>
  ((Math.round(angle / (Math.PI / 12)) % 24) + 24) % 24;

export class SleeperBandLibrary {
  private readonly textures = new Map<number, Texture>();
  constructor(
    private readonly renderer: Renderer,
    private readonly materials: MaterialPalette,
  ) {}
  texture(angle: number) {
    const slot = sleeperBandSlot(angle);
    let texture = this.textures.get(slot);
    if (!texture) {
      texture = withoutGpu(() => this.build((slot * Math.PI) / 12));
      this.textures.set(slot, texture);
    }
    return texture;
  }
  private build(angle: number) {
    const root = new Container();
    for (let i = 0; i < 3; i++) {
      const sleeper = createSleeper(false, angle, this.materials);
      sleeper.rotation = -angle;
      sleeper.position.set((i + 0.5) * SLEEPER.spacing, 2);
      root.addChild(sleeper);
    }
    root.scale.set(128 / SLEEPER_BAND_PERIOD, 64);
    const target = new Container();
    target.addChild(root);
    const texture = this.renderer.generateTexture({
      target,
      frame: new Rectangle(0, 0, 128, 256),
      resolution: 1,
      antialias: true,
      clearColor: [0, 0, 0, 0],
      textureSourceOptions: {
        addressMode: 'repeat',
        autoGenerateMipmaps: true,
        scaleMode: 'linear',
      },
    });
    target.destroy({ children: true, context: true });
    return texture;
  }
  get size() {
    return this.textures.size;
  }
  destroy() {
    for (const texture of this.textures.values()) texture.destroy(true);
    this.textures.clear();
  }
}
