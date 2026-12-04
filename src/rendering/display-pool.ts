import { Container, Graphics } from 'pixi.js';

type Entry<T> = { key: string; item: T };

export class DisplayPool<T extends Container> {
  private readonly entries = new Map<string, Entry<T>>();
  private readonly seen = new Set<string>();
  readonly layer = new Container();

  take(id: string, key: string, create: () => T): T {
    this.seen.add(id);
    const entry = this.entries.get(id);
    if (entry?.key === key) return entry.item;
    entry?.item.destroy({ children: true, context: true });
    const item = create();
    this.layer.addChild(item);
    this.entries.set(id, { key, item });
    return item;
  }

  sweep() {
    for (const [id, entry] of this.entries) {
      if (this.seen.has(id)) continue;
      entry.item.destroy({ children: true, context: true });
      this.entries.delete(id);
    }
    this.seen.clear();
  }

  get size() {
    return this.entries.size;
  }
}

export type DynamicScene = {
  g: Graphics;
  lamps: Graphics;
  targets: Graphics;
  vehicles: DisplayPool<Container>;
  plates: DisplayPool<Container>;
  tailSignals: DisplayPool<Container>;
  tailSignalsBehind: DisplayPool<Container>;
};

export function createDynamicScene(parent: Container): DynamicScene {
  const scene = {
    g: new Graphics(),
    lamps: new Graphics(),
    targets: new Graphics(),
    vehicles: new DisplayPool<Container>(),
    plates: new DisplayPool<Container>(),
    tailSignals: new DisplayPool<Container>(),
    tailSignalsBehind: new DisplayPool<Container>(),
  };
  parent.addChild(
    scene.g,
    scene.tailSignalsBehind.layer,
    scene.vehicles.layer,
    scene.lamps,
    scene.tailSignals.layer,
    scene.plates.layer,
    scene.targets,
  );
  return scene;
}
