import { Container, Graphics } from './scene';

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

  item(id: string) {
    return this.entries.get(id)?.item;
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
  stock: DisplayPool<Container>;
  plates: DisplayPool<Container>;
  tailSignals: DisplayPool<Container>;
  couplings: DisplayPool<Container>;
  tailSignalsBehind: DisplayPool<Container>;
};

const POOLS = [
  'stock',
  'tailSignalsBehind',
  'passengers',
  'vehicles',
  'couplings',
  'personnel',
  'workers',
] as const;

export function createDynamicScene(parent: Container): DynamicScene {
  const pools = Object.fromEntries(
    [...POOLS, 'tailSignals', 'plates'].map((k) => [
      k,
      new DisplayPool<Container>(),
    ]),
  ) as Record<
    (typeof POOLS)[number] | 'tailSignals' | 'plates',
    DisplayPool<Container>
  >;
  const scene: DynamicScene = {
    g: new Graphics(),
    targets: new Graphics(),
    effects: new Container(),
    ...pools,
  };
  parent.addChild(
    scene.g,
    ...POOLS.map((k) => scene[k].layer),
    scene.effects,
    scene.tailSignals.layer,
    scene.plates.layer,
    scene.targets,
  );
  return scene;
}
