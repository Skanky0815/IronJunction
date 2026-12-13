import { timed } from './build-profile';
import { withBakeView } from './modular/assembly';
import { BAKE_ELEVATIONS } from './vegetation-orientation';
import { withoutGpu } from './gpu/gpu-routing';
import { Rectangle, Sprite } from 'pixi.js';
import type { Renderer, Texture } from 'pixi.js';
import { createVegetationModel, vegetationYaw } from './vegetation-model';
import type { VegetationKind } from './vegetation-model';

type Prototype = { texture: Texture; bounds: Rectangle };
const RESOLUTION = 64;
const TILTED_RESOLUTION = 36;
export class VegetationLibrary {
  private readonly prototypes = new Map<string, Prototype>();
  constructor(private readonly renderer: Renderer) {}
  create(kind: VegetationKind, pose: number): Sprite {
    const prototype = this.prototype(kind, pose);
    const sprite = new Sprite(prototype.texture);
    const b = prototype.bounds;
    sprite.anchor.set(-b.x / b.width, -b.y / b.height);
    sprite.eventMode = 'none';
    return sprite;
  }
  prototype(kind: VegetationKind, pose: number, level = 0) {
    const slot = pose % (kind === 'forest' ? 8 : 4);
    const key = `${kind}:${slot}`,
      stored = `${key}:${level}`;
    let prototype = this.prototypes.get(stored);
    if (!prototype) {
      prototype = withoutGpu(() =>
        withBakeView(BAKE_ELEVATIONS[level], () =>
          timed('textureBake', () =>
            this.build(kind, slot, level ? TILTED_RESOLUTION : RESOLUTION),
          ),
        ),
      );
      this.prototypes.set(stored, prototype);
    }
    return { ...prototype, key };
  }
  private build(
    kind: VegetationKind,
    pose: number,
    resolution: number,
  ): Prototype {
    const model = createVegetationModel(kind, vegetationYaw(kind, pose));
    const b = model.getLocalBounds();
    const bounds = new Rectangle(
      b.x - 0.04,
      b.y - 0.04,
      Math.ceil(b.width + 0.08),
      Math.ceil(b.height + 0.08),
    );
    const texture = this.renderer.generateTexture({
      target: model,
      frame: bounds,
      resolution,
      antialias: false,
      clearColor: [0, 0, 0, 0],
      textureSourceOptions: { scaleMode: 'linear', autoGenerateMipmaps: true },
    });
    model.destroy({ children: true, context: true });
    return { texture, bounds };
  }
  get size() {
    return this.prototypes.size;
  }
  get bytes() {
    return [...this.prototypes.values()].reduce(
      (sum, p) =>
        sum + p.texture.source.pixelWidth * p.texture.source.pixelHeight * 4,
      0,
    );
  }
  destroy() {
    for (const p of this.prototypes.values()) p.texture.destroy(true);
    this.prototypes.clear();
  }
}
