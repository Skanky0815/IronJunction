import type { T3Region } from '../shared/t3-regional';
import { regionalPaint } from './t3-regional';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { T3HatchMotion } from './t3-hatches';
import { placedT3Hatches } from './t3-hatches';
import { paintG10Side } from './g10-side-view';
import { assemblyFaces } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';

type Drawing = {
  angle: number;
  region?: T3Region;
  side: boolean;
  materials: MaterialPalette;
  far: ModelLayer;
  near: ModelLayer;
  last: string;
};
const moving = new WeakMap<Container, Drawing>();
export function attachT3Hatches(
  object: Container,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
  region?: T3Region,
) {
  const far = new ModelLayer(),
    near = new ModelLayer();
  object.addChildAt(far, 0);
  object.addChild(near);
  moving.set(object, {
    angle,
    region,
    side,
    materials: { ...materials, locomotivePaint: materials.iron },
    far,
    near,
    last: '',
  });
  updateT3Hatches(object, { coal: 0, water: 0 });
}
export function updateT3Hatches(object: Container, motion: T3HatchMotion) {
  const d = moving.get(object),
    key = [motion.coal, motion.water, motion.sand ?? 0]
      .map((v) => v.toFixed(3))
      .join(':');
  if (!d || d.last === key) return;
  d.last = key;
  const parts = placedT3Hatches(d.angle, motion).map((p) =>
    regionalPaint(p, d.region),
  );
  for (const [g, near] of [
    [d.far, false],
    [d.near, true],
  ] as const) {
    g.clear();
    const group = parts.filter(
      (p) => Number(p.id.split(':').at(-1)) * Math.cos(d.angle) >= 0 === near,
    );
    if (d.side) paintG10Side(g, group, d.materials);
    else
      paintAssemblyFaces(
        g,
        assemblyFaces(group).filter(
          (f) => f.normal.z + f.normal.y * 0.55 > 1e-7,
        ),
        d.materials,
      );
  }
}
