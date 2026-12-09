import { Container, Graphics } from 'pixi.js';

type Entry<T> = { key: string; item: T; retained?: boolean };

export class DisplayPool<T extends Container> {
  private readonly entries = new Map<string, Entry<T>>();
  private readonly seen = new Set<string>();
  readonly layer = new Container();

  take(id: string, key: string, create: () => T): T {
    this.seen.add(id);
    const entry = this.entries.get(id);
    if (entry?.key === key) {
      if (entry.retained) entry.item.visible = true;
      entry.retained = false;
      return entry.item;
    }
    entry?.item.destroy({ children: true, context: true });
    const item = create();
    this.layer.addChild(item);
    this.entries.set(id, { key, item });
    return item;
  }

  sweep(retain?: (item: T) => boolean) {
    for (const [id, entry] of this.entries) {
      if (this.seen.has(id)) continue;
      if (retain?.(entry.item)) {
        entry.item.visible = false;
        entry.retained = true;
        continue;
      }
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
  targets: Graphics;
  effects: Container;
  vehicles: DisplayPool<Container>;
  passengers: DisplayPool<Container>;
  personnel: DisplayPool<Container>;
  workers: DisplayPool<Container>;
  plates: DisplayPool<Container>;
  tailSignals: DisplayPool<Container>;
  couplings: DisplayPool<Container>;
  tailSignalsBehind: DisplayPool<Container>;
};

export function createDynamicScene(parent: Container): DynamicScene {
  const scene = {
    g: new Graphics(),
    targets: new Graphics(),
    effects: new Container(),
    vehicles: new DisplayPool<Container>(),
    passengers: new DisplayPool<Container>(),
    personnel: new DisplayPool<Container>(),
    workers: new DisplayPool<Container>(),
    plates: new DisplayPool<Container>(),
    tailSignals: new DisplayPool<Container>(),
    couplings: new DisplayPool<Container>(),
    tailSignalsBehind: new DisplayPool<Container>(),
  };
  parent.addChild(
    scene.g,
    scene.tailSignalsBehind.layer,
    scene.passengers.layer,
    scene.vehicles.layer,
    scene.couplings.layer,
    scene.personnel.layer,
    scene.workers.layer,
    scene.effects,
    scene.tailSignals.layer,
    scene.plates.layer,
    scene.targets,
  );
  return scene;
}
