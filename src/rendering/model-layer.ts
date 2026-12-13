import { Container, Graphics } from './scene';

export class ModelLayer extends Container {
  private surface?: Graphics;

  get ink() {
    return (this.surface ??= this.addChildAt(new Graphics(), 0));
  }

  clear() {
    this.surface?.clear();
    this.updateCacheTexture();
    return this;
  }
}
