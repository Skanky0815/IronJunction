import { Renderer } from './renderer';
import type { Options } from './renderer';
import { Container } from './node';
import type { Disposal } from './node';
export class Application {
  stage = new Container();
  canvas!: HTMLCanvasElement;
  renderer!: Renderer;
  screen = { width: 0, height: 0 };
  private options!: Options;
  private observer?: ResizeObserver;
  private id: number | null = null;
  private previous = 0;
  private paint = () => this.render();
  ticker = { deltaMS: 0, elapsedMS: 0 };
  async init(options: Options) {
    this.options = options;
    this.canvas = options.canvas ?? document.createElement('canvas');
    this.renderer = new Renderer(this.canvas, options);
    this.resize();
    if (options.resizeTo && options.autoStart === false) {
      this.observer = new ResizeObserver(() => {
        this.resize();
        this.render();
      });
      this.observer.observe(options.resizeTo);
    }
  }
  resize() {
    const { resizeTo, width, height } = this.options;
    this.screen.width = resizeTo?.clientWidth ?? width ?? 1;
    this.screen.height = resizeTo?.clientHeight ?? height ?? 1;
    this.renderer.resize(this.screen.width, this.screen.height);
  }
  render() {
    this.renderer.render(this.stage);
  }
  onFrame(draw: () => void) {
    this.paint = draw;
  }
  private tick = (now: number) => {
    this.ticker.elapsedMS = Math.max(0, now - this.previous);
    this.ticker.deltaMS = Math.min(100, this.ticker.elapsedMS);
    this.previous = now;
    this.id = requestAnimationFrame(this.tick);
    this.paint();
  };
  start() {
    if (this.id !== null) return;
    this.previous = performance.now();
    this.id = requestAnimationFrame(this.tick);
  }
  stop() {
    if (this.id !== null) cancelAnimationFrame(this.id);
    this.id = null;
  }
  destroy(
    remove: boolean | { removeView: boolean },
    opts: Disposal = { children: true },
  ) {
    this.stop();
    this.observer?.disconnect();
    this.stage.destroy(opts);
    this.renderer.destroy();
    if (remove === true || (remove && remove.removeView)) this.canvas.remove();
  }
}
